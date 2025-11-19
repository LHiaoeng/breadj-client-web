<script setup lang="ts">
import { ref, watch } from 'vue'
import { SoundOutlined } from '@ant-design/icons-vue'
import { storeToRefs } from 'pinia'
import { type CollapseProps } from 'ant-design-vue'
import { useSystemStore } from '@/store/modules/SystemStore'
import { TTSServiceProvider } from '@/services/tts/types'
import { edgeTtsService } from '@/services/tts/edgeTTS'
import { edgeTTSOptions } from '@/services/tts'

const systemStore = useSystemStore()

const { ttsServiceProvider, ttsEdgeBaseUrl, ttsEdgeConfig } = storeToRefs(systemStore)

const expandIconPosition = ref<CollapseProps['expandIconPosition']>('end')
const ttsActiveKey = ref(['14', '15'])

// Edge TTS 选项
const { voices, speeds, pitches, styles } = edgeTTSOptions

// 当Edge TTS基础URL改变时，更新edgeTtsService实例
watch(ttsEdgeBaseUrl, (newUrl) => {
    edgeTtsService.setBaseUrl(newUrl)
})

// 当TTS服务提供商改变时，如果选择的是Edge，则应用配置
watch(ttsServiceProvider, (newProvider) => {
    if (newProvider === TTSServiceProvider.EDGE) {
        edgeTtsService.setBaseUrl(ttsEdgeBaseUrl.value)
    }
})

// TTS服务提供商选项
const ttsServiceProviders = [
    { label: 'GBASE', value: TTSServiceProvider.GBASE },
    { label: 'DUI', value: TTSServiceProvider.DUI },
    { label: 'Edge', value: TTSServiceProvider.EDGE }
]
</script>

<template>
    <a-collapse-panel key="13">
        <template #header> <SoundOutlined /> TTS语音服务</template>
        <a-collapse v-model:activeKey="ttsActiveKey" :expand-icon-position="expandIconPosition">
            <a-collapse-panel key="14" header="服务选择">
                <a-form layout="vertical">
                    <a-form-item label="TTS服务提供商">
                        <a-select
                            v-model:value="ttsServiceProvider"
                            :options="ttsServiceProviders"
                        />
                    </a-form-item>
                </a-form>
            </a-collapse-panel>

            <a-collapse-panel
                v-if="ttsServiceProvider === TTSServiceProvider.EDGE"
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
                            :min="0"
                            :max="100"
                            :step="1"
                        />
                    </a-form-item>
                </a-form>
            </a-collapse-panel>
        </a-collapse>
    </a-collapse-panel>
</template>

<style scoped lang="scss"></style>
