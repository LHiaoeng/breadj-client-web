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
export enum TTSServiceProvider {
    GBASE = 'gbase',
    DUI = 'dui',
    EDGE = 'edge'
}

/**
 * 默认TTS服务提供者
 */
export const DEFAULT_TTS_PROVIDER = TTSServiceProvider.EDGE
