<script setup lang="ts">
import { ref, watch, computed, onUnmounted } from 'vue'
import GlobalTTSService from '@/services/tts'
import { useSystemStore } from '@/store/modules/SystemStore'
import { storeToRefs } from 'pinia'
import { LoadingOutlined, DownloadOutlined, SoundOutlined } from '@ant-design/icons-vue'
import { theme } from 'ant-design-vue'

interface Props {
    /**
     * 要转换为语音的文本内容
     */
    text?: string
    /**
     * 下载音频文件时使用的文件名
     */
    title?: string
}

const props = withDefaults(defineProps<Props>(), {
    text: '',
    title: 'tts-audio'
})

const { useToken } = theme
const { token } = useToken()

const themeVariables = computed(() => {
    return {
        '--primaryColor': token.value.colorPrimary
    }
})

const isPlaying = ref(false)
const isLoading = ref(false)
const hasError = ref(false)
const audioUrl = ref('')
const audioElement = ref<HTMLAudioElement | null>(null)

// 获取系统存储实例
const systemStore = useSystemStore()
const { ttsServiceProvider, ttsEdgeBaseUrl, ttsEdgeConfig, ttsDuiConfig } = storeToRefs(systemStore)

// 清理函数
const cleanup = () => {
    if (audioElement.value) {
        audioElement.value.pause()
        audioElement.value = null
    }

    if (audioUrl.value) {
        URL.revokeObjectURL(audioUrl.value)
        audioUrl.value = ''
    }
}

/**
 * 格式化文件名，移除不合法字符
 * @param filename 原始文件名
 * @returns 格式化后的文件名
 */
const formatFilename = (filename: string): string => {
    // 替换不适用于文件系统的字符为下划线
    // 包括Windows保留字符和控制字符(0-31)
    // eslint-disable-next-line no-control-regex
    let formatted = filename.replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')

    // 去除首尾空格
    formatted = formatted.trim()

    // 限制文件名长度（Windows系统限制为255个字符）
    if (formatted.length > 250) {
        formatted = formatted.substring(0, 250)
    }

    // 如果处理后为空，则返回默认名称
    return formatted || 'tts-audio'
}

/**
 * 获取音频文件扩展名
 * @returns 文件扩展名，例如 'mp3' 或 'wav'
 */
const getAudioExtension = (): string => {
    // 根据当前TTS服务提供商获取对应的音频格式
    switch (ttsServiceProvider.value) {
        case 'dui':
            // DUI服务可以从配置中获取audioType
            return ttsDuiConfig.value.audioType || 'wav'
        case 'edge':
            // Edge TTS默认使用mp3格式
            return 'mp3'
        case 'gbase':
        default:
            // GBase服务默认使用mp3格式
            return 'mp3'
    }
}

// 播放音频
const playAudio = async () => {
    // 如果没有文本内容，直接返回
    if (!props.text) return

    try {
        isLoading.value = true
        hasError.value = false

        // 获取TTS结果
        const result = await GlobalTTSService.synthesize({
            text: props.text
        })

        // 保存音频URL
        audioUrl.value = result.audioUrl
        audioElement.value = result.audioElement

        // 监听播放事件
        if (audioElement.value) {
            audioElement.value.onplay = () => {
                isPlaying.value = true
            }

            // 监听结束事件
            audioElement.value.onended = () => {
                isPlaying.value = false
            }

            // 监听暂停事件
            audioElement.value.onpause = () => {
                isPlaying.value = false
            }

            // 播放音频
            await audioElement.value.play()
        }
    } catch (error) {
        console.error('播放音频失败:', error)
        hasError.value = true
    } finally {
        isLoading.value = false
    }
}

// 切换播放状态
const togglePlay = async () => {
    if (isPlaying.value) {
        // 暂停音频
        if (audioElement.value) {
            audioElement.value.pause()
            isPlaying.value = false
        }
    } else if (audioElement.value && audioUrl.value) {
        // 如果已经有音频但未播放，则继续播放
        try {
            await audioElement.value.play()
            isPlaying.value = true
        } catch (error) {
            // 如果播放失败，重新获取音频
            cleanup()
            await playAudio()
        }
    } else {
        // 获取并播放新音频
        await playAudio()
    }
}

// 下载音频
const downloadAudio = () => {
    if (!audioUrl.value) return

    const filename = formatFilename(props.title || 'tts-audio')
    const extension = getAudioExtension()

    const link = document.createElement('a')
    link.href = audioUrl.value
    link.download = `${filename}.${extension}`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
}

// 监听文本变化，重置状态
watch(
    () => props.text,
    () => {
        // 文本变化时，重置所有状态
        cleanup()
        isPlaying.value = false
        isLoading.value = false
        hasError.value = false
        audioUrl.value = ''
    }
)

// 监听TTS配置变化，重置状态
watch(
    [ttsServiceProvider, ttsEdgeBaseUrl, ttsEdgeConfig, ttsDuiConfig],
    () => {
        // TTS配置变化时，重置所有状态
        cleanup()
        isPlaying.value = false
        isLoading.value = false
        hasError.value = false
        audioUrl.value = ''
    },
    { deep: true }
)

// 组件卸载前清理
onUnmounted(() => {
    cleanup()
    window.removeEventListener('beforeunload', cleanup)
})

// 页面卸载前清理
window.addEventListener('beforeunload', cleanup)
</script>

<template>
    <a-space :style="themeVariables" v-if="text">
        <SoundOutlined
            class="tts-icon"
            @click="togglePlay"
            :style="{ color: isPlaying ? 'var(--primaryColor)' : '' }"
        />
        <LoadingOutlined v-if="isLoading" class="tts-loading" />
        <DownloadOutlined v-if="audioUrl && !isLoading" @click="downloadAudio" class="tts-icon" />
    </a-space>
</template>

<style lang="scss" scoped>
.tts-loading {
    color: var(--primaryColor);
}

.tts-icon {
    transition: all 0.3s;
    cursor: pointer;

    &:hover {
        color: var(--primaryColor);
    }
}
</style>
