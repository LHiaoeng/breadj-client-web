import { useSystemStore } from '@/store/modules/SystemStore'
import gbaseTtsService from './gbase'
import duiTtsService from './dui'
import edgeTtsService from './edge'
import {
    GlobalTTSOptions,
    TTSResult,
    DEFAULT_TTS_PROVIDER,
    registerTTSProvider,
    TTSServiceProviderValues,
    TTSServiceProviderLabels
} from './types'

// 导出Edge TTS选项数据和服务
export { edgeTTSOptions } from './edge/options'
export { getTTSProviderOptions, registerTTSProvider } from './types'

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
    static async synthesize(
        options: GlobalTTSOptions,
        provider: string | null = null
    ): Promise<TTSResult> {
        // 如果没有指定provider，则使用系统配置的provider
        const actualProvider = provider || GlobalTTSService.getCurrentProvider()
        const systemStore = useSystemStore()
        try {
            // 根据指定的服务提供者选择对应的服务
            switch (actualProvider) {
                case TTSServiceProviderValues.DUI: {
                    const { voiceId, speed, volume, audioType } = systemStore.ttsDuiConfig

                    return await duiTtsService.synthesize(options.text, {
                        voiceId: options.voiceId || voiceId,
                        speed: options.speed || speed,
                        volume: options.volume || volume,
                        audioType: options.audioType || audioType
                    })
                }

                case TTSServiceProviderValues.EDGE: {
                    const { voice, speed, pitch, volume, style } = systemStore.ttsEdgeConfig

                    return await edgeTtsService.synthesize(options.text, {
                        voice: options.voiceId || voice,
                        speed: options.speed || speed,
                        pitch: options.pitch || pitch,
                        volume: options.volume || volume,
                        style: options.style || style
                    })
                }

                case TTSServiceProviderValues.GBASE:
                default: {
                    // 使用GBase服务
                    return await gbaseTtsService.synthesize({
                        text: options.text,
                        lang: options.lang || 'zh'
                    })
                }
            }
        } catch (error) {
            console.error(`TTS synthesis failed for provider ${actualProvider}:`, error)
            throw error
        }
    }

    /**
     * 播放音频
     * @param options TTS选项
     * @param provider 指定TTS服务提供者
     */
    static async play(options: GlobalTTSOptions, provider: string | null = null): Promise<void> {
        try {
            const result = await GlobalTTSService.synthesize(options, provider)
            await result.audioElement.play()
        } catch (error) {
            console.error('TTS play failed:', error)
            throw error
        }
    }

    /**
     * 下载音频文件
     * @param options TTS选项
     * @param filename 文件名
     * @param provider 指定TTS服务提供者
     */
    static async download(
        options: GlobalTTSOptions,
        filename: string = 'tts-audio.wav',
        provider: string | null = null
    ): Promise<void> {
        try {
            const result = await GlobalTTSService.synthesize(options, provider)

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
            console.error('TTS download failed:', error)
            throw error
        }
    }
}

// 创建并导出单例实例
export const globalTtsService = new GlobalTTSService()

export default GlobalTTSService
