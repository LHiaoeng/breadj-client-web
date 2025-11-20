import { useSystemStore } from '@/store/modules/SystemStore'
import GBaseTTSService from './gbase'
import DuiTtsService, { duiTtsService, DuiTtsConfig, DuiVoiceOption } from './dui'
import { edgeTtsService, EdgeTtsConfig } from './edgeTTS'
import {
    GlobalTTSOptions,
    TTSResult,
    RetryOptions,
    DEFAULT_TTS_PROVIDER,
    registerTTSProvider,
    TTSServiceProviderValues,
    TTSServiceProviderLabels
} from './types'

// 导出Edge TTS选项数据和服务
export { edgeTTSOptions } from './edgeTTSOptions'
export { edgeTtsService } from './edgeTTS'
export { getTTSProviderOptions, registerTTSProvider } from './types'

/**
 * 获取DUI平台的语音选项列表
 * @returns Promise<DuiVoiceOption[]>
 */
export async function fetchDuiVoiceOptions(): Promise<DuiVoiceOption[]> {
    return DuiTtsService.fetchVoiceOptions()
}

/**
 * 获取所有可用的语音选项列表
 * @returns Promise<DuiVoiceOption[]>
 */
export async function fetchAllVoiceOptions(): Promise<DuiVoiceOption[]> {
    return fetchDuiVoiceOptions()
}

// 自动注册服务提供者
// 使用配置对象中定义的标签进行注册
Object.entries(TTSServiceProviderLabels).forEach(([provider, label]) => {
    registerTTSProvider(provider, label)
})

/**
 * 全局TTS服务类
 *
 * 添加新的TTS服务：
 * 1. 在types.ts中的TTSServiceProviders对象中添加新的服务配置
 * 2. 创建对应的服务实现文件
 * 3. 在GlobalTTSService类中添加对应的服务处理逻辑
 */
class GlobalTTSService {
    private gbaseService = GBaseTTSService

    private duiService = duiTtsService

    private edgeService = edgeTtsService

    /**
     * 等待指定时间
     * @param ms 等待时间（毫秒）
     * @returns Promise
     */
    private static wait(ms: number): Promise<void> {
        return new Promise((resolve) => {
            setTimeout(resolve, ms)
        })
    }

    /**
     * 获取当前系统配置的TTS服务提供商
     * @returns string
     */
    static getCurrentProvider(): string {
        try {
            const systemStore = useSystemStore()
            return systemStore.ttsServiceProvider || DEFAULT_TTS_PROVIDER
        } catch (error) {
            console.warn('Failed to get TTS provider from store, using default:', error)
            return DEFAULT_TTS_PROVIDER
        }
    }

    /**
     * 生成语音 - 不自动重试
     * @param options TTS选项
     * @param provider 指定TTS服务提供者，默认使用系统配置
     * @returns TTS结果
     */
    async synthesize(
        options: GlobalTTSOptions,
        provider: string | null = null
    ): Promise<TTSResult> {
        // 如果没有指定provider，则使用系统配置的provider
        const actualProvider = provider || GlobalTTSService.getCurrentProvider()

        // 根据指定的服务提供者选择对应的服务
        switch (actualProvider) {
            case TTSServiceProviderValues.DUI: {
                return this.synthesizeWithDui(options.text, {
                    voiceId: options.voiceId,
                    speed: options.speed,
                    volume: options.volume,
                    audioType: options.audioType
                })
            }

            case TTSServiceProviderValues.EDGE: {
                return this.synthesizeWithEdge(options.text, {
                    voice: options.voiceId,
                    speed: options.speed,
                    pitch: options.pitch,
                    volume: options.volume,
                    style: options.style
                })
            }

            case TTSServiceProviderValues.GBASE:
            default: {
                // 使用GBase服务
                const result = await this.gbaseService.generateSpeech({
                    text: options.text,
                    lang: options.lang || 'zh'
                })

                // 创建audio元素
                const audioElement = new Audio(result.audioUrl)

                return {
                    audioBlob: result.audioBlob,
                    audioUrl: result.audioUrl,
                    audioElement
                }
            }
        }
    }

    /**
     * 使用DUI服务生成语音
     * @param text 文本
     * @param config DUI配置
     * @returns TTS结果
     */
    async synthesizeWithDui(text: string, config?: Partial<DuiTtsConfig>): Promise<TTSResult> {
        const audioElement = await this.duiService.synthesize(text, config)

        // 由于DUI服务直接返回audio元素，我们需要创建一个blob URL
        // 注意：这种方式无法获取实际的blob，仅用于统一接口
        const audioUrl = audioElement.src

        return {
            audioBlob: new Blob(), // DUI服务不返回blob
            audioUrl,
            audioElement
        }
    }

    /**
     * 使用Edge服务生成语音
     * @param text 文本
     * @param config Edge配置
     * @returns TTS结果
     */
    async synthesizeWithEdge(text: string, config?: Partial<EdgeTtsConfig>): Promise<TTSResult> {
        try {
            // 应用系统配置的Edge TTS参数
            let finalConfig = config || {}

            try {
                const systemStore = useSystemStore()

                // 合并配置，优先使用传入的配置，其次使用系统存储中的配置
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

            const audioElement = await this.edgeService.synthesize(text, finalConfig)

            // 由于Edge服务直接返回audio元素，我们需要创建一个blob URL
            // 注意：这种方式无法获取实际的blob，仅用于统一接口
            const audioUrl = audioElement.src

            return {
                audioBlob: new Blob(), // Edge服务不返回blob
                audioUrl,
                audioElement
            }
        } catch (error) {
            console.error('Failed to synthesize with Edge TTS:', error)
            throw error
        }
    }

    /**
     * 播放音频
     * @param options TTS选项
     * @param provider 指定TTS服务提供者
     */
    async play(options: GlobalTTSOptions, provider: string | null = null): Promise<void> {
        try {
            const result = await this.synthesize(options, provider)
            await result.audioElement.play()
        } catch (error) {
            console.error('Failed to play audio:', error)
            throw error
        }
    }

    /**
     * 下载音频文件
     * @param options TTS选项
     * @param filename 文件名
     * @param provider 指定TTS服务提供者
     */
    async download(
        options: GlobalTTSOptions,
        filename: string = 'tts-audio.wav',
        provider: string | null = null
    ): Promise<void> {
        try {
            const result = await this.synthesize(options, provider)

            // 创建下载链接
            const link = document.createElement('a')
            link.href = result.audioUrl
            link.download = filename
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)

            // 清理URL对象
            setTimeout(() => URL.revokeObjectURL(result.audioUrl), 1000)
        } catch (error) {
            console.error('Failed to download audio:', error)
            throw error
        }
    }

    /**
     * 手动重试方法 - 用于在调用失败时手动重试
     * @param fn 要重试的函数
     * @param retryOptions 重试选项
     * @returns 函数执行结果
     */
    private static async retry<T>(
        fn: () => Promise<T>,
        retryOptions: RetryOptions = {}
    ): Promise<T> {
        const { maxRetries = 3, delay = 1000 } = retryOptions
        let lastError: Error

        for (let i = 0; i <= maxRetries; i += 1) {
            try {
                // eslint-disable-next-line no-await-in-loop
                return await fn()
            } catch (error) {
                lastError = error as Error
                console.warn(`Attempt ${i + 1} failed:`, error)

                // 如果不是最后一次重试，等待后重试
                if (i < maxRetries) {
                    // eslint-disable-next-line no-await-in-loop
                    await GlobalTTSService.wait(delay * 2 ** i) // 指数退避
                }
            }
        }

        throw new Error(`Operation failed after ${maxRetries + 1} attempts: ${lastError?.message}`)
    }
}

// 创建并导出单例实例
export const globalTtsService = new GlobalTTSService()

export default GlobalTTSService
