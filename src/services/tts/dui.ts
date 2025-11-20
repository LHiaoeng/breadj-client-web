import axios from 'axios'

/**
 * DUI TTS 配置接口
 */
export interface DuiTtsConfig {
    voiceId: string
    /**
     * 语速，范围：0-100
     */
    speed: number
    /**
     * 音量，范围：0.7-2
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

/**
 * DUI TTS 服务类
 * <p><a href="https://www.talkinggenie.com/tts">官方网站</a></p>
 */
class DuiTtsService {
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
    async synthesize(text: string, config?: Partial<DuiTtsConfig>): Promise<HTMLAudioElement> {
        // 如果没有提供文本，则返回 reject
        if (!text) {
            return Promise.reject(new Error('Text is required'))
        }

        // 合并配置
        const finalConfig: DuiTtsConfig = { ...this.defaultConfig, ...config }

        // 处理参数，确保在有效范围内
        // 当speed或volume未传入时，使用默认值
        const speed = finalConfig.speed || this.defaultConfig.speed
        const volume = finalConfig.volume || this.defaultConfig.volume

        // 构建 URL
        const params = new URLSearchParams({
            text,
            voiceId: finalConfig.voiceId || this.defaultConfig.voiceId,
            speed: speed.toString(),
            volume: volume.toString(),
            audioType: finalConfig.audioType || this.defaultConfig.audioType
        })

        const url = `${this.baseUrl}?${params.toString()}`

        // 创建并返回音频对象
        const audio = new Audio(url)

        // 添加错误处理
        return new Promise((resolve, reject) => {
            audio.onloadeddata = () => resolve(audio)
            audio.onerror = (e) => reject(new Error(`Failed to load audio: ${e}`))
            audio.load()
        })
    }

    /**
     * 播放指定文本的语音
     * @param text 要播放的文本
     * @param config 配置选项
     * @returns 返回音频播放完成的 Promise
     */
    async play(text: string, config?: Partial<DuiTtsConfig>): Promise<void> {
        try {
            const audio = await this.synthesize(text, config)
            await audio.play()
        } catch (error) {
            console.error('Failed to play audio:', error)
            throw error
        }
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

// 创建并导出单例实例
export const duiTtsService = new DuiTtsService()

// 兼容旧版本的直接调用方式
export const getDescriptionAudio = (description: string): void => {
    if (!description) return

    duiTtsService.play(description).catch((error) => {
        console.error('TTS play error:', error)
    })
}

export default DuiTtsService
