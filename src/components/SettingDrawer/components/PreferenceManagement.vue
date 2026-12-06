<script setup lang="ts">
import { computed, h, ref } from 'vue'
import {
    DownloadOutlined,
    UploadOutlined,
    ReloadOutlined,
    LockOutlined,
    RollbackOutlined,
    DeleteOutlined
} from '@antdv-next/icons'
import { message, Modal } from 'antdv-next'
import type { CollapseProps, UploadProps } from 'antdv-next'
import {
    PREFERENCE_MODULES,
    PreferenceModule,
    buildExportFile,
    downloadExportFile,
    importPreferences,
    isEncryptedFile,
    parseImportFile,
    summarize,
    MAX_IMPORT_FILE_SIZE,
    getBackupList,
    restoreBackup,
    deleteBackup,
    clearAllBackups,
    BackupRecord
} from '@/utils/preferenceIO'

const expandIconPlacement = ref<CollapseProps['expandIconPlacement']>('end')
const activeKey = ref(['export', 'import'])

// ==================== 模块选项 ====================

const moduleOptions = [
    { label: '系统设置（主题、布局、TTS）', value: 'system' },
    { label: '背景图设置', value: 'background' },
    { label: '自定义快捷方式', value: 'customShortcut' },
    { label: '主页布局开关', value: 'mainLayout' }
]

// ==================== 导出 ====================

const exportLoading = ref(false)
const exportSelectedModules = ref<PreferenceModule[]>([...PREFERENCE_MODULES])
const exportIncludeSensitive = ref(false)
const exportEnableEncryption = ref(false)
const exportPassword = ref('')
const exportPasswordConfirm = ref('')

const canExport = computed(() => {
    if (exportSelectedModules.value.length === 0) return false
    if (exportEnableEncryption.value) {
        if (!exportPassword.value || exportPassword.value.length < 6) return false
        if (exportPassword.value !== exportPasswordConfirm.value) return false
    }
    return true
})

const handleExport = () => {
    if (!canExport.value) return
    exportLoading.value = true
    try {
        const file = buildExportFile({
            modules: exportSelectedModules.value,
            includeSensitive: exportIncludeSensitive.value,
            password: exportEnableEncryption.value ? exportPassword.value : undefined
        })
        downloadExportFile(file)
        message.success('偏好设置已导出')
        // 清空密码输入
        exportPassword.value = ''
        exportPasswordConfirm.value = ''
    } catch (err: any) {
        message.error(`导出失败：${err.message || '未知错误'}`)
    } finally {
        exportLoading.value = false
    }
}

// ==================== 备份管理 ====================

const backupList = ref<BackupRecord[]>(getBackupList())

/** 刷新备份列表 */
const refreshBackupList = () => {
    backupList.value = getBackupList()
}

// ==================== 导入 ====================

const importLoading = ref(false)
const importPasswordModalOpen = ref(false)
const importPassword = ref('')
const importFileContent = ref('')
const importPreviewData = ref<ReturnType<typeof summarize> | null>(null)
const importIsEncrypted = ref(false)

/** 执行实际导入 */
const doImport = () => {
    importLoading.value = true
    try {
        const result = importPreferences(importFileContent.value, {
            password: importIsEncrypted.value ? importPassword.value : undefined
        })
        message.success(`导入成功，已恢复 ${result.importedModules.length} 个模块的配置`)
        if (result.backupKey) {
            // eslint-disable-next-line no-console
            console.info(`[偏好导入] 旧配置已备份到 localStorage: ${result.backupKey}`)
        }
        // 清理状态
        importFileContent.value = ''
        importPassword.value = ''
        importPreviewData.value = null
        // 刷新备份列表
        refreshBackupList()
    } catch (err: any) {
        message.error(`导入失败：${err.message || '未知错误'}`)
    } finally {
        importLoading.value = false
    }
}

/** 预览导入数据并二次确认 */
const previewAndConfirm = () => {
    try {
        const { data } = parseImportFile(
            importFileContent.value,
            importIsEncrypted.value ? importPassword.value : undefined
        )
        importPreviewData.value = summarize(data)

        const summary = importPreviewData.value
        Modal.confirm({
            title: '确认导入偏好设置？',
            content: h('div', {}, [
                h('p', { style: 'margin: 0 0 8px' }, '将导入以下内容（覆盖当前配置）：'),
                summary.themeStyle
                    ? h('p', { style: 'margin: 0' }, `· 主题风格：${summary.themeStyle}`)
                    : null,
                summary.colorPrimary
                    ? h('p', { style: 'margin: 0' }, `· 主色：${summary.colorPrimary}`)
                    : null,
                h('p', { style: 'margin: 0' }, `· 自定义快捷方式：${summary.shortcutCount} 个`),
                summary.hasBackground
                    ? h(
                          'p',
                          { style: 'margin: 0' },
                          `· 壁纸：${summary.backgroundTitle || '已包含'}`
                      )
                    : null,
                h(
                    'p',
                    { style: 'margin: 8px 0 0; color: #faad14' },
                    '提示：当前配置会自动备份，可在控制台查看备份键。'
                )
            ]),
            okText: '确认导入',
            cancelText: '取消',
            onOk: () => doImport()
        })
    } catch (err: any) {
        message.error(`文件校验失败：${err.message || '未知错误'}`)
    }
}

/** 处理用户选择的文件 */
const beforeUpload: UploadProps['beforeUpload'] = (file) => {
    if (file.size > MAX_IMPORT_FILE_SIZE) {
        message.error(`文件过大，超出 ${MAX_IMPORT_FILE_SIZE / 1024 / 1024}MB 限制`)
        return false
    }

    const reader = new FileReader()
    reader.onload = (e) => {
        const content = e.target?.result as string
        importFileContent.value = content
        importIsEncrypted.value = isEncryptedFile(content)

        if (importIsEncrypted.value) {
            // 加密文件需要先输入密码
            importPassword.value = ''
            importPasswordModalOpen.value = true
        } else {
            // 明文文件直接预览
            previewAndConfirm()
        }
    }
    reader.onerror = () => {
        message.error('文件读取失败')
    }
    reader.readAsText(file)

    // 阻止 antd Upload 自动上传
    return false
}

/** 加密文件密码确认 */
const handlePasswordConfirm = () => {
    if (!importPassword.value) {
        message.warning('请输入密码')
        return
    }
    importPasswordModalOpen.value = false
    previewAndConfirm()
}

// ==================== 重置 ====================

const PREFERENCE_STORAGE_KEYS = [
    'SystemStore',
    'BackgroundStore',
    'CustomShortcutStore',
    'MainLayoutStore'
]

const handleReset = () => {
    Modal.confirm({
        title: '重置为默认设置？',
        content: '此操作将清空所有偏好配置（主题、快捷方式、壁纸等），不可恢复。',
        okText: '确认重置',
        okButtonProps: { danger: true },
        cancelText: '取消',
        onOk: () => {
            PREFERENCE_STORAGE_KEYS.forEach((storageKey) => {
                localStorage.removeItem(storageKey)
            })
            message.success('已重置为默认设置，即将刷新页面')
            setTimeout(() => window.location.reload(), 800)
        }
    })
}

/** 恢复指定备份 */
const handleRestore = (record: BackupRecord) => {
    try {
        const modules = restoreBackup(record.key)
        message.success(`已恢复 ${modules.length} 个模块的配置`)
    } catch (err: any) {
        message.error(`恢复失败：${err.message || '未知错误'}`)
    }
}

/** 删除指定备份 */
const handleDeleteBackup = (record: BackupRecord) => {
    deleteBackup(record.key)
    refreshBackupList()
    message.success('备份已删除')
}

/** 清除所有备份 */
const handleClearAllBackups = () => {
    Modal.confirm({
        title: '清除所有备份？',
        content: '此操作不可恢复，确定要删除所有备份记录吗？',
        okText: '确认清除',
        okButtonProps: { danger: true },
        cancelText: '取消',
        onOk: () => {
            clearAllBackups()
            refreshBackupList()
            message.success('所有备份已清除')
        }
    })
}
</script>

<template>
    <a-collapse v-model:activeKey="activeKey" :expand-icon-placement="expandIconPlacement">
        <!-- 导出面板 -->
        <a-collapse-panel key="export" header="导出偏好设置">
            <a-form layout="vertical">
                <a-form-item label="选择要导出的模块">
                    <a-checkbox-group
                        v-model:value="exportSelectedModules"
                        :options="moduleOptions"
                    />
                </a-form-item>

                <a-form-item>
                    <a-checkbox v-model:checked="exportIncludeSensitive">
                        包含敏感配置
                        <a-tooltip
                            title="如自定义 TTS 服务地址，可能含内网信息，导出后请谨慎保管文件"
                        >
                            <span style="color: #faad14; margin-left: 4px">(?)</span>
                        </a-tooltip>
                    </a-checkbox>
                </a-form-item>

                <a-form-item>
                    <a-checkbox v-model:checked="exportEnableEncryption">
                        <LockOutlined /> 加密导出（推荐）
                    </a-checkbox>
                </a-form-item>

                <template v-if="exportEnableEncryption">
                    <a-form-item label="设置密码">
                        <a-input-password
                            v-model:value="exportPassword"
                            placeholder="至少 6 位"
                            autocomplete="new-password"
                        />
                    </a-form-item>
                    <a-form-item label="确认密码">
                        <a-input-password
                            v-model:value="exportPasswordConfirm"
                            placeholder="再次输入密码"
                            autocomplete="new-password"
                        />
                        <a-typography-text
                            v-if="exportPasswordConfirm && exportPassword !== exportPasswordConfirm"
                            type="danger"
                            style="display: block; margin-top: 4px; font-size: 12px"
                        >
                            两次密码不一致
                        </a-typography-text>
                    </a-form-item>
                </template>

                <a-form-item>
                    <a-button
                        type="primary"
                        :icon="h(DownloadOutlined)"
                        :loading="exportLoading"
                        :disabled="!canExport"
                        @click="handleExport"
                    >
                        导出
                    </a-button>
                </a-form-item>
            </a-form>
        </a-collapse-panel>

        <!-- 导入面板 -->
        <a-collapse-panel key="import" header="导入偏好设置">
            <a-form layout="vertical">
                <a-form-item label="选择配置文件">
                    <a-upload
                        accept=".json"
                        :show-upload-list="false"
                        :before-upload="beforeUpload"
                        :disabled="importLoading"
                    >
                        <a-button :icon="h(UploadOutlined)" :loading="importLoading">
                            选择 JSON 文件
                        </a-button>
                    </a-upload>
                    <div class="import-hint">
                        支持加密和非加密配置文件，导入前会自动备份当前配置
                    </div>
                </a-form-item>
            </a-form>
        </a-collapse-panel>

        <!-- 备份管理面板 -->
        <a-collapse-panel key="backup" header="备份管理">
            <a-form layout="vertical">
                <a-form-item>
                    <a-button size="small" @click="refreshBackupList">刷新列表</a-button>
                    <a-button
                        v-if="backupList.length > 0"
                        size="small"
                        danger
                        style="margin-left: 8px"
                        @click="handleClearAllBackups"
                    >
                        清除所有备份
                    </a-button>
                </a-form-item>
                <a-form-item v-if="backupList.length === 0">
                    <a-empty description="暂无备份记录" :styles="{ image: { height: '40px' } }" />
                </a-form-item>
                <a-listy
                    v-else
                    :items="backupList"
                    :row-key="(item: BackupRecord) => item.key"
                    :height="200"
                    :styles="{ item: { paddingBlock: '6px', paddingInline: '8px' } }"
                >
                    <template #itemRender="item">
                        <a-flex align="center" justify="space-between" gap="small">
                            <span class="backup-date">{{ item.date }}</span>
                            <a-space size="small">
                                <a-popconfirm
                                    :title="`恢复到 ${item.date} 的配置？`"
                                    ok-text="确认恢复"
                                    cancel-text="取消"
                                    @confirm="handleRestore(item)"
                                >
                                    <a-tooltip title="恢复此备份">
                                        <a-button
                                            type="link"
                                            size="small"
                                            :icon="h(RollbackOutlined)"
                                        />
                                    </a-tooltip>
                                </a-popconfirm>
                                <a-popconfirm
                                    title="确定删除此备份？不可恢复"
                                    ok-text="删除"
                                    cancel-text="取消"
                                    @confirm="handleDeleteBackup(item)"
                                >
                                    <a-tooltip title="删除此备份">
                                        <a-button
                                            type="link"
                                            size="small"
                                            danger
                                            :icon="h(DeleteOutlined)"
                                        />
                                    </a-tooltip>
                                </a-popconfirm>
                            </a-space>
                        </a-flex>
                    </template>
                </a-listy>
            </a-form>
        </a-collapse-panel>

        <!-- 重置面板 -->
        <a-collapse-panel key="reset" header="重置">
            <a-form layout="vertical">
                <a-form-item label="恢复所有偏好为默认值">
                    <a-button danger :icon="h(ReloadOutlined)" @click="handleReset">
                        重置为默认
                    </a-button>
                </a-form-item>
            </a-form>
        </a-collapse-panel>
    </a-collapse>

    <!-- 加密文件密码输入弹窗 -->
    <a-modal
        v-model:open="importPasswordModalOpen"
        title="该文件已加密"
        centered
        width="min(420px, calc(100vw - 24px))"
        ok-text="确认"
        cancel-text="取消"
        @ok="handlePasswordConfirm"
    >
        <a-form layout="vertical">
            <a-form-item label="请输入解密密码">
                <a-input-password
                    v-model:value="importPassword"
                    placeholder="导出时设置的密码"
                    autocomplete="off"
                    @keyup.enter="handlePasswordConfirm"
                />
            </a-form-item>
        </a-form>
    </a-modal>
</template>

<style scoped lang="scss">
.import-hint {
    margin-top: 4px;
    color: var(--colorTextSecondary);
    font-size: 12px;
}

.backup-date {
    color: var(--colorText);
    font-size: 13px;
}
</style>
