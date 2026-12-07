/**
 * 偏好设置导入/导出工具
 *
 * 设计要点：
 * - 收集 4 个 Pinia Store 的持久化字段，按模块分组
 * - 过滤运行时状态字段（如 isFirstVisit、backgroundExpire、palette 等）
 * - 使用 SHA-256 校验文件完整性
 * - 支持可选 AES 加密（基于 crypto-js + PBKDF2）
 * - JSON Schema 与未来云端 user_preference 表结构同构，便于阶段二平滑升级
 */

import CryptoJS from 'crypto-js'
import { useSystemStore } from '@/store/modules/SystemStore'
import { useBackgroundStore } from '@/store/modules/BackgroundStore'
import useCustomShortcutStore from '@/store/modules/CustomShortcutStore'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'

// ==================== Schema 定义 ====================

/** Schema 标识，用于版本兼容判断 */
export const PREFERENCE_SCHEMA_ID = 'breadj-preferences/v1'

/** 当前版本号，遵循 SemVer */
export const PREFERENCE_SCHEMA_VERSION = '1.0.0'

/** 模块名常量，与未来云端表的 module 字段一致 */
export const PREFERENCE_MODULES = ['system', 'background', 'customShortcut', 'mainLayout'] as const

export type PreferenceModule = (typeof PREFERENCE_MODULES)[number]

/** 文件大小上限（5MB），防止恶意大文件导入 */
export const MAX_IMPORT_FILE_SIZE = 5 * 1024 * 1024

/** 快捷方式数量上限，防止恶意构造 */
export const MAX_SHORTCUTS = 200

/** 各模块的偏好数据结构 */
export interface PreferenceData {
    system?: Record<string, any>
    background?: Record<string, any>
    customShortcut?: Record<string, any>
    mainLayout?: Record<string, any>
}

/** 导出 JSON 文件的完整结构 */
export interface PreferenceExportFile {
    $schema: string
    version: string
    exportedAt: string
    exportedFrom: {
        appVersion: string
        userAgent: string
        origin: string
    }
    /** 是否为加密文件 */
    encrypted?: boolean
    /** 加密文件的实际数据为 base64 字符串；明文文件直接是 PreferenceData */
    preferences: PreferenceData | string
    /** SHA-256 校验和（不含 checksum 字段本身的 JSON 字符串） */
    checksum: string
}

/** 导出选项 */
export interface ExportOptions {
    /** 要导出的模块，默认全部 */
    modules?: PreferenceModule[]
    /** 是否包含敏感配置（如 ttsEdgeBaseUrl），默认 false */
    includeSensitive?: boolean
    /** 加密密码，传入则启用 AES 加密 */
    password?: string
}

/** 导入选项 */
export interface ImportOptions {
    /** 解密密码（加密文件必填） */
    password?: string
    /** 仅导入指定模块，默认全部 */
    modules?: PreferenceModule[]
    /** 导入前是否自动备份当前配置到 localStorage */
    backup?: boolean
}

/** 导入结果 */
export interface ImportResult {
    success: boolean
    importedModules: PreferenceModule[]
    summary: {
        themeStyle?: string
        shortcutCount?: number
        hasBackground?: boolean
        [key: string]: any
    }
    backupKey?: string
}

// ==================== 字段白名单 ====================

/**
 * 各模块允许导出的字段白名单
 * 与各 Store 的 persist.paths 保持一致，但剔除运行时状态
 */
const EXPORT_WHITELIST: Record<PreferenceModule, string[]> = {
    system: [
        'themeStyle',
        'colorPrimary',
        'compactStyle',
        'happyWorkTheme',
        'snowEffect',
        'bgOpacity',
        'useBgColorPrimary',
        'mainContentWidth',
        'showTour',
        'defaultSearchEngine',
        'ttsServiceProvider',
        'ttsEdgeConfig',
        'ttsDuiConfig'
        // 'isFirstVisit' 不导出：导入后不应在新设备触发引导
        // 'ttsEdgeBaseUrl' 单独通过 includeSensitive 控制
    ],
    background: [
        'isDailyBackground',
        'backgroundSourceSelectedList',
        'backgroundTypeSelectedList',
        'background'
        // 'backgroundExpire' 不导出：与具体浏览器会话有关
    ],
    customShortcut: ['shortcuts', 'isShowCustomShortcuts'],
    mainLayout: ['isShowNewsCard', 'isShowSearchComponent']
}

/** 敏感字段（需用户明确选择是否导出） */
const SENSITIVE_FIELDS: Record<PreferenceModule, string[]> = {
    system: ['ttsEdgeBaseUrl'],
    background: [],
    customShortcut: [],
    mainLayout: []
}

/** 壁纸对象中需要剔除的运行时计算字段 */
const BACKGROUND_RUNTIME_FIELDS = ['palette', 'dominantColor']

// ==================== 工具函数 ====================

/** 从对象中提取白名单字段 */
function pickFields<T extends Record<string, any>>(source: T, fields: string[]): Partial<T> {
    const result: Record<string, any> = {}
    fields.forEach((key) => {
        if (source[key] !== undefined) {
            result[key] = source[key]
        }
    })
    return result as Partial<T>
}

/** 计算 SHA-256 校验和 */
function calculateChecksum(data: any): string {
    const json = JSON.stringify(data)
    return `sha256:${CryptoJS.SHA256(json).toString(CryptoJS.enc.Hex)}`
}

/** AES 加密（PBKDF2 派生密钥 + 随机 IV/Salt） */
function encrypt(plaintext: string, password: string): string {
    const salt = CryptoJS.lib.WordArray.random(128 / 8)
    const iv = CryptoJS.lib.WordArray.random(128 / 8)
    const key = CryptoJS.PBKDF2(password, salt, {
        keySize: 256 / 32,
        iterations: 10000
    })
    const encrypted = CryptoJS.AES.encrypt(plaintext, key, { iv })
    // 格式：salt(hex) + ':' + iv(hex) + ':' + ciphertext(base64)
    return `${salt.toString(CryptoJS.enc.Hex)}:${iv.toString(
        CryptoJS.enc.Hex
    )}:${encrypted.toString()}`
}

/** AES 解密 */
function decrypt(payload: string, password: string): string {
    const [saltHex, ivHex, ciphertext] = payload.split(':')
    if (!saltHex || !ivHex || !ciphertext) {
        throw new Error('加密数据格式错误')
    }
    const salt = CryptoJS.enc.Hex.parse(saltHex)
    const iv = CryptoJS.enc.Hex.parse(ivHex)
    const key = CryptoJS.PBKDF2(password, salt, {
        keySize: 256 / 32,
        iterations: 10000
    })
    const decrypted = CryptoJS.AES.decrypt(ciphertext, key, { iv })
    const plaintext = decrypted.toString(CryptoJS.enc.Utf8)
    if (!plaintext) {
        throw new Error('解密失败，密码可能错误')
    }
    return plaintext
}

// ==================== 收集与还原 ====================

/** 收集所有 Store 的持久化数据 */
export function collectPreferences(options: ExportOptions = {}): PreferenceData {
    const { modules = [...PREFERENCE_MODULES], includeSensitive = false } = options

    const result: PreferenceData = {}

    if (modules.includes('system')) {
        const store = useSystemStore()
        const fields = [...EXPORT_WHITELIST.system]
        if (includeSensitive) {
            fields.push(...SENSITIVE_FIELDS.system)
        }
        result.system = pickFields(store.$state, fields)
    }

    if (modules.includes('background')) {
        const store = useBackgroundStore()
        const data = pickFields(store.$state, EXPORT_WHITELIST.background) as Record<string, any>
        // 剔除壁纸对象中的运行时字段
        if (data.background) {
            const cleaned = { ...data.background }
            BACKGROUND_RUNTIME_FIELDS.forEach((field) => {
                delete cleaned[field]
            })
            data.background = cleaned
        }
        result.background = data
    }

    if (modules.includes('customShortcut')) {
        const store = useCustomShortcutStore()
        result.customShortcut = pickFields(store.$state, EXPORT_WHITELIST.customShortcut)
    }

    if (modules.includes('mainLayout')) {
        const store = useMainLayoutStore()
        result.mainLayout = pickFields(store.$state, EXPORT_WHITELIST.mainLayout)
    }

    return result
}

/** 将偏好数据写入对应 Store（通过 $patch 触发持久化） */
export function applyPreferences(
    data: PreferenceData,
    modules: PreferenceModule[] = [...PREFERENCE_MODULES]
): PreferenceModule[] {
    const applied: PreferenceModule[] = []

    if (modules.includes('system') && data.system) {
        const store = useSystemStore()
        store.$patch(data.system)
        applied.push('system')
    }

    if (modules.includes('background') && data.background) {
        const store = useBackgroundStore()
        store.$patch(data.background as any)
        // 触发调色盘重新计算，避免使用导入文件中可能过期的颜色
        if (data.background.background) {
            store.setBgColorPalette(data.background.background as any)
        }
        applied.push('background')
    }

    if (modules.includes('customShortcut') && data.customShortcut) {
        const store = useCustomShortcutStore()
        store.$patch(data.customShortcut)
        applied.push('customShortcut')
    }

    if (modules.includes('mainLayout') && data.mainLayout) {
        const store = useMainLayoutStore()
        store.$patch(data.mainLayout)
        applied.push('mainLayout')
    }

    return applied
}

// ==================== 导出 ====================

/** 构造导出 JSON 文件 */
export function buildExportFile(options: ExportOptions = {}): PreferenceExportFile {
    const preferences = collectPreferences(options)

    const baseFile: Omit<PreferenceExportFile, 'checksum'> = {
        $schema: PREFERENCE_SCHEMA_ID,
        version: PREFERENCE_SCHEMA_VERSION,
        exportedAt: new Date().toISOString(),
        exportedFrom: {
            appVersion: import.meta.env.VITE_APP_VERSION || '0.0.0',
            userAgent: navigator.userAgent,
            origin: window.location.origin
        },
        preferences
    }

    if (options.password) {
        const ciphertext = encrypt(JSON.stringify(preferences), options.password)
        const encryptedFile: Omit<PreferenceExportFile, 'checksum'> = {
            ...baseFile,
            encrypted: true,
            preferences: ciphertext
        }
        return {
            ...encryptedFile,
            checksum: calculateChecksum(encryptedFile)
        }
    }

    return {
        ...baseFile,
        checksum: calculateChecksum(baseFile)
    }
}

/** 触发浏览器下载 */
export function downloadExportFile(file: PreferenceExportFile): void {
    const json = JSON.stringify(file, null, 2)
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)

    const timestamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14)
    const suffix = file.encrypted ? '.encrypted' : ''
    const filename = `breadj-preferences-${timestamp}${suffix}.json`

    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
}

// ==================== 导入 ====================

/** 检查版本兼容性 */
function isVersionCompatible(version: string): boolean {
    const [major] = version.split('.')
    const [currentMajor] = PREFERENCE_SCHEMA_VERSION.split('.')
    return major === currentMajor
}

/** 校验导入文件结构 */
function validateExportFile(file: any): asserts file is PreferenceExportFile {
    if (!file || typeof file !== 'object') {
        throw new Error('文件格式错误：不是有效的 JSON 对象')
    }
    if (file.$schema !== PREFERENCE_SCHEMA_ID) {
        throw new Error(`文件格式不匹配：期望 ${PREFERENCE_SCHEMA_ID}，实际 ${file.$schema}`)
    }
    if (typeof file.version !== 'string' || !isVersionCompatible(file.version)) {
        throw new Error(
            `版本不兼容：文件版本 ${file.version}，当前支持 ${PREFERENCE_SCHEMA_VERSION}`
        )
    }
    if (typeof file.checksum !== 'string') {
        throw new Error('文件缺少校验和')
    }

    // 校验 checksum
    const { checksum, ...rest } = file
    const expectedChecksum = calculateChecksum(rest)
    if (checksum !== expectedChecksum) {
        throw new Error('文件校验失败：内容可能已损坏或被篡改')
    }
}

/** 校验快捷方式数据合法性 */
function validateShortcuts(data: PreferenceData): void {
    const shortcuts = data.customShortcut?.shortcuts
    if (!shortcuts) return
    if (!Array.isArray(shortcuts)) {
        throw new Error('快捷方式数据格式错误')
    }
    if (shortcuts.length > MAX_SHORTCUTS) {
        throw new Error(`快捷方式数量超出上限（${MAX_SHORTCUTS}）`)
    }
}

/** 解析导入文件，返回偏好数据 */
export function parseImportFile(
    content: string,
    password?: string
): {
    file: PreferenceExportFile
    data: PreferenceData
} {
    let parsed: any
    try {
        parsed = JSON.parse(content)
    } catch {
        throw new Error('文件不是有效的 JSON 格式')
    }

    validateExportFile(parsed)

    let data: PreferenceData
    if (parsed.encrypted) {
        if (!password) {
            throw new Error('该文件已加密，请输入密码')
        }
        const plaintext = decrypt(parsed.preferences as string, password)
        try {
            data = JSON.parse(plaintext) as PreferenceData
        } catch {
            throw new Error('解密后数据无法解析')
        }
    } else {
        data = parsed.preferences as PreferenceData
    }

    validateShortcuts(data)

    return { file: parsed, data }
}

/** 备份当前配置到 localStorage */
function backupCurrentPreferences(): string {
    const snapshot = collectPreferences({ includeSensitive: true })
    const key = `breadj/preferences-backup-${Date.now()}`
    localStorage.setItem(key, JSON.stringify(snapshot))
    return key
}

/** 生成导入摘要（用于 UI 预览） */
export function summarize(data: PreferenceData): ImportResult['summary'] {
    return {
        themeStyle: data.system?.themeStyle,
        colorPrimary: data.system?.colorPrimary,
        shortcutCount: data.customShortcut?.shortcuts?.length ?? 0,
        hasBackground: !!data.background?.background?.url,
        backgroundTitle: data.background?.background?.title
    }
}

/** 执行导入 */
export function importPreferences(content: string, options: ImportOptions = {}): ImportResult {
    const { password, modules = [...PREFERENCE_MODULES], backup = true } = options

    const { data } = parseImportFile(content, password)

    let backupKey: string | undefined
    if (backup) {
        backupKey = backupCurrentPreferences()
    }

    const importedModules = applyPreferences(data, modules)

    return {
        success: true,
        importedModules,
        summary: summarize(data),
        backupKey
    }
}

// ==================== 辅助：判断文件是否加密（解析前快速识别） ====================

export function isEncryptedFile(content: string): boolean {
    try {
        const parsed = JSON.parse(content)
        return parsed?.encrypted === true
    } catch {
        return false
    }
}

// ==================== 备份管理 ====================

/** 备份键前缀 */
const BACKUP_KEY_PREFIX = 'breadj/preferences-backup-'

/** 备份记录 */
export interface BackupRecord {
    key: string
    timestamp: number
    date: string
}

/** 获取所有备份记录（按时间倒序） */
export function getBackupList(): BackupRecord[] {
    const records: BackupRecord[] = []
    for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i)
        if (key && key.startsWith(BACKUP_KEY_PREFIX)) {
            const timestampStr = key.slice(BACKUP_KEY_PREFIX.length)
            const timestamp = parseInt(timestampStr, 10)
            if (!Number.isNaN(timestamp)) {
                records.push({
                    key,
                    timestamp,
                    date: new Date(timestamp).toLocaleString('zh-CN')
                })
            }
        }
    }
    // 按时间倒序（最新的在前）
    return records.sort((a, b) => b.timestamp - a.timestamp)
}

/** 恢复指定备份 */
export function restoreBackup(backupKey: string): PreferenceModule[] {
    const raw = localStorage.getItem(backupKey)
    if (!raw) {
        throw new Error('备份数据不存在或已被清除')
    }

    let data: PreferenceData
    try {
        data = JSON.parse(raw) as PreferenceData
    } catch {
        throw new Error('备份数据格式损坏')
    }

    return applyPreferences(data)
}

/** 删除指定备份 */
export function deleteBackup(backupKey: string): void {
    localStorage.removeItem(backupKey)
}

/** 清除所有备份 */
export function clearAllBackups(): void {
    const keys: string[] = []
    for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i)
        if (key && key.startsWith(BACKUP_KEY_PREFIX)) {
            keys.push(key)
        }
    }
    keys.forEach((key) => localStorage.removeItem(key))
}
