/**
 * Edge TTS 服务
 */

import axios from 'axios'
import { useSystemStore } from '@/store/modules/SystemStore'
import {
    VoiceOption,
    SpeedOption,
    PitchOption,
    StyleOption,
    getVoiceOptions,
    getSpeedOptions,
    getPitchOptions,
    getStyleOptions
} from './options'
import type { EdgeTtsConfig } from './types'

/**
 * Edge TTS 服务类
 */
class EdgeTtsService {
    private defaultConfig: EdgeTtsConfig = {
        voice: 'zh-CN-YunxiNeural',
        speed: 1.0,
        pitch: 0,
        volume: 100,
        style: 'general'
    }

    /**
     * 获取基础URL
     * @returns 基础URL
     */
    private static getBaseUrl(): string {
        const systemStore = useSystemStore()
        // BaseUrl 必须由用户提供，系统不提供默认值
        if (!systemStore.ttsEdgeBaseUrl || systemStore.ttsEdgeBaseUrl.trim() === '') {
            throw new Error(
                'Edge TTS BaseUrl is not configured. Please provide a valid BaseUrl in settings.'
            )
        }
        return systemStore.ttsEdgeBaseUrl.trim()
    }

    /**
     * 获取语音选项
     */
    static getVoiceOptions(): VoiceOption[] {
        return getVoiceOptions()
    }

    /**
     * 获取语速选项
     */
    static getSpeedOptions(): SpeedOption[] {
        return getSpeedOptions()
    }

    /**
     * 获取音调选项
     */
    static getPitchOptions(): PitchOption[] {
        return getPitchOptions()
    }

    /**
     * 获取风格选项
     */
    static getStyleOptions(): StyleOption[] {
        return getStyleOptions()
    }

    /**
     * 合成语音
     * @param text 要合成的文本
     * @param config 配置选项
     * @returns 返回音频对象的 Promise
     */
    async synthesize(text: string, config?: Partial<EdgeTtsConfig>) {
        // 如果没有提供文本，则返回 reject
        if (!text) {
            return Promise.reject(new Error('Text is required'))
        }

        // Apply system Edge TTS parameters
        let finalConfig: Partial<EdgeTtsConfig> = config || {}

        try {
            const systemStore = useSystemStore()

            // Merge configurations, prioritize passed configurations, then use system store configurations
            const storeConfig = systemStore.ttsEdgeConfig || {}

            finalConfig = {
                voice: finalConfig.voice ?? storeConfig.voice,
                pitch: finalConfig.pitch ?? storeConfig.pitch,
                volume: finalConfig.volume ?? storeConfig.volume,
                style: finalConfig.style ?? storeConfig.style,
                speed: finalConfig.speed ?? storeConfig.speed
            }
        } catch (error) {
            console.warn('Failed to get Edge TTS config from store:', error)
        }

        // 合并配置
        const mergedConfig: EdgeTtsConfig = { ...this.defaultConfig, ...finalConfig }

        // 构建请求体
        const requestBody = {
            input: text,
            voice: mergedConfig.voice || this.defaultConfig.voice,
            speed: String(mergedConfig.speed ?? this.defaultConfig.speed),
            pitch: String(mergedConfig.pitch ?? this.defaultConfig.pitch),
            volume: String(mergedConfig.volume ?? this.defaultConfig.volume),
            style: mergedConfig.style || this.defaultConfig.style
        }

        try {
            // 直接从store获取baseUrl
            const baseUrl = EdgeTtsService.getBaseUrl()
            const url = `${baseUrl}/v1/audio/speech`

            // 使用 axios 发送 POST 请求
            const response = await axios.post(url, requestBody, {
                responseType: 'blob'
            })

            // 创建并返回音频对象
            const audioUrl = URL.createObjectURL(response.data)
            const audio = new Audio(audioUrl)

            // 添加错误处理
            return new Promise<{
                audioBlob: Blob
                audioUrl: string
                audioElement: HTMLAudioElement
            }>((resolve, reject) => {
                audio.onloadeddata = () =>
                    resolve({
                        audioBlob: response.data,
                        audioUrl,
                        audioElement: audio
                    })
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
        const result = await this.synthesize(text, config)
        await result.audioElement.play()
    }
}

// Create and export a singleton instance
const edgeTtsService = new EdgeTtsService()

export default edgeTtsService
