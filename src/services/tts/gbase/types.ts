/**
 * GBase TTS 类型定义
 */

export interface GBaseTTSOptions {
    text: string
    lang: string
}

export interface GBaseTTSResult {
    audioBlob: Blob
    audioUrl: string
}
