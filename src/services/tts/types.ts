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

/**
 * TTS服务提供者枚举
 */
export enum TTSServiceProviderEnum {
    GBASE = 'gbase',
    DUI = 'dui',
    EDGE = 'edge'
}

/**
 * 默认TTS服务提供者
 */
export const DEFAULT_TTS_PROVIDER = TTSServiceProviderEnum.EDGE

/**
 * TTS服务提供者选项接口
 */
export interface TTSProviderOption {
    label: string
    value: TTSServiceProviderEnum
}

/**
 * 获取默认标签
 * @param provider 服务提供者
 * @returns 默认标签
 */
function getDefaultLabel(provider: TTSServiceProviderEnum): string {
    // 将驼峰命名转换为合适的标签格式
    return provider.charAt(0).toUpperCase() + provider.slice(1)
}

/**
 * TTS服务提供者注册表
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
 * @param provider 服务提供者枚举值
 * @param label 显示标签
 */
export function registerTTSProvider(provider: TTSServiceProviderEnum, label: string): void {
    providerRegistry[provider] = { label }
}

/**
 * 获取TTS服务提供者选项列表
 */
export function getTTSProviderOptions(): TTSProviderOption[] {
    // 合并显式注册的服务和枚举中的服务
    const allProviders = new Set([
        ...Object.keys(providerRegistry),
        ...Object.values(TTSServiceProviderEnum)
    ])

    return Array.from(allProviders).map((provider) => {
        const providerKey = provider as TTSServiceProviderEnum
        return {
            value: providerKey,
            label: providerRegistry[providerKey]?.label || getDefaultLabel(providerKey)
        }
    })
}
