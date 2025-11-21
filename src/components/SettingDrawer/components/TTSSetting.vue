<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { type CollapseProps } from 'ant-design-vue'
import { useSystemStore } from '@/store/modules/SystemStore'
import { TTSServiceProviderValues, getTTSProviderOptions } from '@/services/tts/types'
import { edgeTTSOptions } from '@/services/tts/edge/options'
import { DuiTtsService } from '@/services/tts/dui'

const systemStore = useSystemStore()

const { ttsServiceProvider, ttsEdgeBaseUrl, ttsEdgeConfig, ttsDuiConfig } = storeToRefs(systemStore)

const expandIconPosition = ref<CollapseProps['expandIconPosition']>('end')
const ttsActiveKey = ref(['14', '15', '16'])

// Edge TTS 选项
const { voices, speeds, pitches, styles } = edgeTTSOptions

// DUI TTS 选项
const duiVoices = ref<any[]>([])
const duiAudioTypes = reactive([
    { value: 'wav', label: 'WAV格式' },
    { value: 'mp3', label: 'MP3格式' }
])

// 加载DUI语音选项
const loadDuiVoiceOptions = async () => {
    try {
        const options = await DuiTtsService.fetchVoiceOptions()
        duiVoices.value = options.map((option) => ({
            value: option.voiceId,
            label: `${option.displayName} (${option.description})`
        }))
    } catch (error) {
        console.error('获取DUI语音选项失败:', error)
        // 设置一些默认选项以防API失败
        duiVoices.value = [
            { value: 'qiumum_0gushi', label: '精品秋木 活泼开朗 (适合有声读物等场景)' }
        ]
    }
}

// 初始化时加载DUI语音选项
loadDuiVoiceOptions()

// 监听DUI配置变化并保存到store
watch(
    ttsDuiConfig,
    (newConfig) => {
        systemStore.setTtsDuiConfig(newConfig)
    },
    { deep: true }
)

// TTS服务提供商选项 - 通过函数获取
const ttsServiceProviders = getTTSProviderOptions()
</script>

<template>
    <a-collapse v-model:activeKey="ttsActiveKey" :expand-icon-position="expandIconPosition">
        <a-collapse-panel key="14" header="服务选择">
            <a-form layout="vertical">
                <a-form-item label="TTS服务提供商">
                    <a-select v-model:value="ttsServiceProvider" :options="ttsServiceProviders" />
                </a-form-item>
            </a-form>
        </a-collapse-panel>

        <a-collapse-panel
            v-if="ttsServiceProvider === TTSServiceProviderValues.DUI"
            key="16"
            header="DUI TTS配置"
        >
            <a-form layout="vertical">
                <a-form-item label="语音">
                    <a-select
                        v-model:value="ttsDuiConfig.voiceId"
                        :options="duiVoices"
                        show-search
                        option-filter-prop="label"
                        placeholder="请选择语音角色"
                    />
                </a-form-item>

                <a-form-item label="语速 (0.7-2.0)">
                    <a-slider
                        v-model:value="ttsDuiConfig.speed"
                        :marks="{ 0.7: '0.7', 1: '1', 1.5: '1.5', 2: '2' }"
                        :min="0.7"
                        :max="2.0"
                        :step="0.1"
                    />
                </a-form-item>

                <a-form-item label="音量 (0-100)">
                    <a-slider
                        v-model:value="ttsDuiConfig.volume"
                        :marks="{ 0: '0', 25: '25', 50: '50', 75: '75', 100: '100' }"
                        :min="0"
                        :max="100"
                        :step="1"
                    />
                </a-form-item>

                <!--                <a-form-item label="音频格式">-->
                <!--                    <a-select-->
                <!--                        v-model:value="ttsDuiConfig.audioType"-->
                <!--                        :options="duiAudioTypes"-->
                <!--                        placeholder="请选择音频格式"-->
                <!--                    />-->
                <!--                </a-form-item>-->
            </a-form>
        </a-collapse-panel>

        <a-collapse-panel
            v-if="ttsServiceProvider === TTSServiceProviderValues.EDGE"
            key="15"
            header="Edge TTS配置"
        >
            <a-form layout="vertical">
                <a-form-item label="基础URL">
                    <a-input
                        v-model:value="ttsEdgeBaseUrl"
                        placeholder="请输入Edge TTS服务基础URL（必填）"
                    />
                    <div
                        v-if="!ttsEdgeBaseUrl || ttsEdgeBaseUrl.trim() === ''"
                        style="color: red; margin-top: 5px"
                    >
                        请输入有效的 BaseURL，否则 Edge TTS 服务将无法工作
                    </div>
                </a-form-item>

                <a-divider />

                <a-form-item label="语音">
                    <a-select
                        v-model:value="ttsEdgeConfig.voice"
                        :options="
                            voices.map((v) => ({
                                value: v.value,
                                label: `${v.label} (${v.description})`
                            }))
                        "
                    />
                </a-form-item>

                <a-form-item label="语速">
                    <a-select
                        v-model:value="ttsEdgeConfig.speed"
                        :options="
                            speeds.map((s) => ({
                                value: s.value,
                                label: `${s.label} ${s.emoji}`
                            }))
                        "
                    />
                </a-form-item>

                <a-form-item label="音调">
                    <a-select
                        v-model:value="ttsEdgeConfig.pitch"
                        :options="
                            pitches.map((p) => ({
                                value: p.value,
                                label: `${p.label} ${p.emoji}`
                            }))
                        "
                    />
                </a-form-item>

                <a-form-item label="风格">
                    <a-select
                        v-model:value="ttsEdgeConfig.style"
                        :options="
                            styles.map((s) => ({
                                value: s.value,
                                label: `${s.label} ${s.emoji}`
                            }))
                        "
                    />
                </a-form-item>

                <a-form-item label="音量">
                    <a-slider
                        v-model:value="ttsEdgeConfig.volume"
                        :marks="{ 0: '0', 25: '25', 50: '50', 75: '75', 100: '100' }"
                        :min="0"
                        :max="100"
                        :step="1"
                    />
                    <div class="slider-value">当前值: {{ ttsEdgeConfig.volume }}</div>
                </a-form-item>
            </a-form>
        </a-collapse-panel>
    </a-collapse>
</template>

<style scoped lang="scss"></style>
