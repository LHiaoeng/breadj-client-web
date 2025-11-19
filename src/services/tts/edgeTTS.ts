import axios from 'axios'
import {
    VoiceOption,
    SpeedOption,
    PitchOption,
    StyleOption,
    getVoiceOptions,
    getSpeedOptions,
    getPitchOptions,
    getStyleOptions
} from './edgeTTSOptions'

/**
 * Edge TTS 配置接口
 */
export interface EdgeTtsConfig {
    voice?: string
    speed?: number
    pitch?: number
    volume?: number
    style?: string
}

/**
 * Edge TTS 服务类
 */
class EdgeTtsService {
    private baseUrl: string

    private defaultConfig: EdgeTtsConfig

    constructor() {
        // 默认使用示例域名，实际可通过系统设置更改
        this.baseUrl = 'https://tts-voice-magic.lh549902834.workers.dev'
        this.defaultConfig = {
            voice: 'zh-CN-YunxiNeural',
            speed: 1.0,
            pitch: 0,
            volume: 100,
            style: 'general'
        }
    }

    /**
     * 设置基础URL
     * @param url 基础URL
     */
    setBaseUrl(url: string): void {
        this.baseUrl = url
    }

    /**
     * 获取语音选项
     */
    getVoiceOptions(): VoiceOption[] {
        return getVoiceOptions()
    }

    /**
     * 获取语速选项
     */
    getSpeedOptions(): SpeedOption[] {
        return getSpeedOptions()
    }

    /**
     * 获取音调选项
     */
    getPitchOptions(): PitchOption[] {
        return getPitchOptions()
    }

    /**
     * 获取风格选项
     */
    getStyleOptions(): StyleOption[] {
        return getStyleOptions()
    }

    /**
     * 合成语音
     * @param text 要合成的文本
     * @param config 配置选项
     * @returns 返回音频对象的 Promise
     */
    async synthesize(text: string, config?: Partial<EdgeTtsConfig>): Promise<HTMLAudioElement> {
        // 如果没有提供文本，则返回 reject
        if (!text) {
            return Promise.reject(new Error('Text is required'))
        }

        // 合并配置
        const finalConfig: EdgeTtsConfig = { ...this.defaultConfig, ...config }

        // 构建请求体
        const requestBody = {
            input: text,
            voice: finalConfig.voice || this.defaultConfig.voice!,
            speed: String(finalConfig.speed || this.defaultConfig.speed),
            pitch: String(finalConfig.pitch || this.defaultConfig.pitch),
            volume: String(finalConfig.volume || this.defaultConfig.volume),
            style: finalConfig.style || this.defaultConfig.style!
        }

        const url = `${this.baseUrl}/v1/audio/speech`

        try {
            // 使用 axios 发送 POST 请求
            const response = await axios.post(url, requestBody, {
                responseType: 'blob'
            })

            // 创建并返回音频对象
            const audioUrl = URL.createObjectURL(response.data)
            const audio = new Audio(audioUrl)

            // 添加错误处理
            return new Promise((resolve, reject) => {
                audio.onloadeddata = () => resolve(audio)
                audio.onerror = (e) => {
                    URL.revokeObjectURL(audioUrl)
                    reject(new Error(`Failed to load audio: ${e}`))
                }

                // 开始加载音频
                audio.load()
            })
        } catch (error) {
            return Promise.reject(new Error(`Failed to synthesize speech: ${error}`))
        }
    }

    /**
     * 播放指定文本的语音
     * @param text 要播放的文本
     * @param config 配置选项
     * @returns 返回音频播放完成的 Promise
     */
    async play(text: string, config?: Partial<EdgeTtsConfig>): Promise<void> {
        try {
            const audio = await this.synthesize(text, config)
            await audio.play()
        } catch (error) {
            console.error('Failed to play audio:', error)
            throw error
        }
    }
}

// 创建并导出单例实例
export const edgeTtsService = new EdgeTtsService()

export default EdgeTtsService
