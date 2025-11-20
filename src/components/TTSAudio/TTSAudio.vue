<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import GlobalTTSService, { globalTtsService } from '@/services/tts'
import { useSystemStore } from '@/store/modules/SystemStore'
import { storeToRefs } from 'pinia'
import { LoadingOutlined, DownloadOutlined, SoundOutlined } from '@ant-design/icons-vue'
import { theme } from 'ant-design-vue'

interface Props {
    text?: string
}

const props = withDefaults(defineProps<Props>(), {
    text: ''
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
const { ttsServiceProvider, ttsEdgeBaseUrl, ttsEdgeConfig } = storeToRefs(systemStore)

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

// 播放音频
const playAudio = async () => {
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

    const link = document.createElement('a')
    link.href = audioUrl.value
    link.download = 'tts-audio.mp3'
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
    [ttsServiceProvider, ttsEdgeBaseUrl, ttsEdgeConfig],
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
