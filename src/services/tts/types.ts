/**
 * TTS服务通用类型定义
 */

export interface GlobalTTSOptions {
    text: string
    lang?: string
    voiceId?: string
    speed?: number
    volume?: number
    audioType?: string
    pitch?: number
    style?: string
}

export interface TTSResult {
    audioBlob: Blob
    audioUrl: string
    audioElement: HTMLAudioElement
}

export interface RetryOptions {
    maxRetries?: number
    delay?: number
}

export interface DuiTtsConfig {
    voiceId: string
    speed: number
    volume: number
    audioType: string
}

export interface EdgeTtsConfig {
    voice?: string
    rate?: number
    pitch?: number
    volume?: number
    style?: string
}

export interface VoiceOption {
    id: string
    name: string
    displayName: string
    description: string
    locale: string
    gender: string
    provider: string
}

/**
 * TTS服务提供者配置
 */
export const TTSServiceProviders = {
    GBASE: {
        value: 'gbase',
        label: 'GBASE'
    },
    DUI: {
        value: 'dui',
        label: 'DUI'
    },
    EDGE: {
        value: 'edge',
        label: 'EdgeTTS'
    }
} as const

/**
 * TTS服务提供者值的集合
 */
export const TTSServiceProviderValues = Object.fromEntries(
    Object.entries(TTSServiceProviders).map(([key, provider]) => [key, provider.value])
) as { [K in keyof typeof TTSServiceProviders]: (typeof TTSServiceProviders)[K]['value'] }

/**
 * TTS服务提供者标签的集合
 */
export const TTSServiceProviderLabels = Object.fromEntries(
    Object.entries(TTSServiceProviders).map(([key, provider]) => [provider.value, provider.label])
) as {
    [K in keyof typeof TTSServiceProviders as (typeof TTSServiceProviders)[K]['value']]: (typeof TTSServiceProviders)[K]['label']
}

/**
 * 默认TTS服务提供者
 */
export const DEFAULT_TTS_PROVIDER = TTSServiceProviderValues.EDGE

/**
 * TTS服务提供者选项接口
 */
export interface TTSProviderOption {
    label: string
    value: string
}

/**
 * 获取默认标签
 * @param provider 服务提供者
 * @returns 默认标签
 */
function getDefaultLabel(provider: string): string {
    // 将驼峰命名转换为合适的标签格式
    return provider.charAt(0).toUpperCase() + provider.slice(1)
}

/**
 * TTS服务提供者注册表
 *
 * 用于存储已注册的服务提供者及其显示标签
 */
interface TTSProviderRegistry {
    [key: string]: {
        label: string
    }
}

// 自动注册机制
const providerRegistry: TTSProviderRegistry = {}

/**
 * 注册TTS服务提供者
 *
 * 在添加新的TTS服务时，需要在对应的服务实现文件中调用此函数注册服务
 * @param provider 服务提供者枚举值
 * @param label 显示标签
 */
export function registerTTSProvider(provider: string, label: string): void {
    providerRegistry[provider] = { label }
}

/**
 * 获取TTS服务提供者选项列表
 *
 * 此函数会自动收集所有已注册的服务提供者并生成选项列表
 * 新增服务提供者后无需手动修改此函数
 */
export function getTTSProviderOptions(): TTSProviderOption[] {
    // 合并显式注册的服务和枚举中的服务
    const allProviders = new Set([
        ...Object.keys(providerRegistry),
        ...Object.values(TTSServiceProviderValues)
    ])

    return Array.from(allProviders).map((provider) => {
        return {
            value: provider,
            label:
                providerRegistry[provider]?.label ||
                TTSServiceProviderLabels[provider] ||
                getDefaultLabel(provider)
        }
    })
}