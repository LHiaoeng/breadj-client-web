import axios from 'axios'
import type { DuiTtsConfig, DuiVoiceOption } from './types'

/**
 * DUI TTS 服务类
 * <p><a href="https://www.talkinggenie.com/tts">官方网站</a></p>
 */
export class DuiTtsService {
    private readonly baseUrl: string = 'https://dds.dui.ai/runtime/v1/synthesize'

    private defaultConfig: DuiTtsConfig = {
        voiceId: 'qiumum_0gushi',
        speed: 1,
        volume: 100,
        audioType: 'wav'
    }

    /**
     * 合成语音
     * @param text 要合成的文本
     * @param config 配置选项
     * @returns 返回音频对象的 Promise
     */
    async synthesize(text: string, config?: Partial<DuiTtsConfig>) {
        // 如果没有提供文本，则返回 reject
        if (!text) {
            return Promise.reject(new Error('Text is required'))
        }

        // 合并配置
        const finalConfig: DuiTtsConfig = { ...this.defaultConfig, ...config }

        // 构建 URL
        const params = new URLSearchParams({
            text,
            voiceId: finalConfig.voiceId || this.defaultConfig.voiceId,
            speed: (finalConfig.speed || this.defaultConfig.speed).toString(),
            volume: (finalConfig.volume || this.defaultConfig.volume).toString(),
            audioType: finalConfig.audioType || this.defaultConfig.audioType
        })

        const url = `${this.baseUrl}?${params.toString()}`

        // 创建并返回音频对象
        const audio = new Audio(url)

        // 添加错误处理
        return new Promise<{ audioBlob: Blob; audioUrl: string; audioElement: HTMLAudioElement }>(
            (resolve, reject) => {
                audio.onloadeddata = () => {
                    // Since DUI service directly returns audio element, we need to create a blob URL
                    // Note: This approach cannot get the actual blob, only for unified interface
                    const audioUrl = audio.src
                    resolve({
                        audioBlob: new Blob(), // DUI service doesn't return blob
                        audioUrl,
                        audioElement: audio
                    })
                }
                audio.onerror = (e) => reject(new Error(`Failed to load audio: ${e}`))
                audio.load()
            }
        )
    }

    /**
     * 播放指定文本的语音
     * @param text 要播放的文本
     * @param config 配置选项
     * @returns 返回音频播放完成的 Promise
     */
    async play(text: string, config?: Partial<DuiTtsConfig>): Promise<void> {
        const result = await this.synthesize(text, config)
        await result.audioElement.play()
    }

    /**
     * 获取DUI平台的语音选项列表
     * @returns Promise<DuiVoiceOption[]>
     */
    static async fetchVoiceOptions(): Promise<DuiVoiceOption[]> {
        try {
            const response = await axios.get(
                'https://www.talkinggenie.com/api/v2/website/ttsVoice/page',
                {
                    params: {
                        page: 1,
                        pageSize: 1000,
                        publish: true
                    }
                }
            )

            return response.data.result?.content || []
        } catch (error) {
            console.error('获取DUI语音选项失败:', error)
            return []
        }
    }
}

// Create and export a singleton instance
export const duiTtsService = new DuiTtsService()

export default duiTtsService
