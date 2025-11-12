import axios from 'axios'

/**
 * DUI TTS 配置接口
 */
export interface DuiTtsConfig {
    voiceId: string
    speed: number
    volume: number
    audioType: string
}

/**
 * DUI TTS 服务类
 */
class DuiTtsService {
    private readonly baseUrl: string

    private defaultConfig: DuiTtsConfig

    constructor() {
        this.baseUrl = 'https://dds.dui.ai/runtime/v1/synthesize'
        this.defaultConfig = {
            voiceId: 'qiumum_0gushi',
            speed: 1,
            volume: 50,
            audioType: 'wav'
        }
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

        // 构建 URL
        const params = new URLSearchParams({
            voiceId: finalConfig.voiceId,
            text,
            speed: finalConfig.speed.toString(),
            volume: finalConfig.volume.toString(),
            audioType: finalConfig.audioType
        })

        const url = `${this.baseUrl}?${params.toString()}`

        // 创建并返回音频对象
        const audio = new Audio(url)

        // 添加错误处理
        return new Promise((resolve, reject) => {
            audio.onloadeddata = () => resolve(audio)
            audio.onerror = (e) => reject(new Error(`Failed to load audio: ${e}`))

            // 开始加载音频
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
