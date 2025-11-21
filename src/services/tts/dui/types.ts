/**
 * DUI TTS 配置接口
 */
export interface DuiTtsConfig {
    voiceId: string
    /**
     * 语速，范围：0.7-2.0，步长：0.1
     */
    speed: number
    /**
     * 音量，范围：0-100，步长：1
     */
    volume: number
    audioType: string
}

/**
 * DUI 语音选项接口
 */
export interface DuiVoiceOption {
    id: number
    voiceName: string
    voiceId: string
    displayName: string
    description: string
    defaultText: string
    publish: boolean
    useCount: number
    sequence: number
    labelIdList: number[]
}
