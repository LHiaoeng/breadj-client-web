<script setup lang="ts">
import { computed, h, ref } from 'vue'
import { CheckOutlined, ExportOutlined, ReloadOutlined } from '@antdv-next/icons'
import { storeToRefs } from 'pinia'
import { DEFAULT_SNOW_EFFECT_CONFIG, useSystemStore } from '@/store/modules/SystemStore'
import type { SnowEffectConfig } from '@/store/modules/SystemStore'
import { useBackgroundStore } from '@/store/modules/BackgroundStore'
import type { CollapseProps } from 'antdv-next'

const systemStore = useSystemStore()
const backgroundStore = useBackgroundStore()

const {
    bgOpacity,
    compactStyle,
    happyWorkTheme,
    colorPrimary,
    themeStyle,
    useBgColorPrimary,
    mainContentWidth
} = storeToRefs(systemStore)

const expandIconPlacement = ref<CollapseProps['expandIconPlacement']>('end')
const appearanceActiveKey = ref(['1', '2', '3', '4', '7', '8', '9'])

const snowConfig = computed<SnowEffectConfig>(() => systemStore.getSnowEffect)

const snowPresets: Array<{ label: string; config: Partial<SnowEffectConfig> }> = [
    {
        label: '轻雪',
        config: { density: 40, speed: 0.7, size: 0.8, wind: 0, opacity: 0.65 }
    },
    {
        label: '标准',
        config: { ...DEFAULT_SNOW_EFFECT_CONFIG }
    },
    {
        label: '漫雪',
        config: { density: 130, speed: 1.2, size: 1.2, wind: 0.4, opacity: 0.85 }
    },
    {
        label: '暴风雪',
        config: { density: 190, speed: 1.9, size: 1.3, wind: 1.4, opacity: 0.9 }
    }
]

const updateSnow = (patch: Partial<SnowEffectConfig>) => {
    systemStore.setSnowEffect(patch)
}

const resetSnow = () => {
    systemStore.resetSnowEffect()
}

const applySnowPreset = (presetConfig: Partial<SnowEffectConfig>) => {
    updateSnow({ ...presetConfig, enabled: true })
}

const snowEnabled = computed<boolean>({
    get: () => snowConfig.value.enabled,
    set: (val) => updateSnow({ enabled: Boolean(val) })
})

const snowDensity = computed<number>({
    get: () => snowConfig.value.density,
    set: (val) => updateSnow({ density: Number(val) })
})

const snowSpeed = computed<number>({
    get: () => snowConfig.value.speed,
    set: (val) => updateSnow({ speed: Number(val) })
})

const snowSize = computed<number>({
    get: () => snowConfig.value.size,
    set: (val) => updateSnow({ size: Number(val) })
})

const snowWind = computed<number>({
    get: () => snowConfig.value.wind,
    set: (val) => updateSnow({ wind: Number(val) })
})

const snowOpacity = computed<number>({
    get: () => snowConfig.value.opacity,
    set: (val) => updateSnow({ opacity: Number(val) })
})

const snowInteractive = computed<boolean>({
    get: () => snowConfig.value.interactive,
    set: (val) => updateSnow({ interactive: Boolean(val) })
})

// 主题颜色列表
const colorList = [
    {
        key: '焦糖暖橙（默认）',
        color: '#D66912'
    },
    {
        key: '蜂蜜暖金',
        color: '#F8B25D'
    },
    {
        key: '拂晓蓝',
        color: '#1890FF'
    },
    {
        key: '薄暮',
        color: '#F5222D'
    },
    {
        key: '火山',
        color: '#FA541C'
    },
    {
        key: '日暮',
        color: '#FAAD14'
    },
    {
        key: '明青',
        color: '#13C2C2'
    },
    {
        key: '极光绿',
        color: '#52C41A'
    },
    {
        key: '极客蓝',
        color: '#2F54EB'
    },
    {
        key: '酱紫',
        color: '#722ED1'
    },
    {
        key: '英雄联盟主题色',
        color: '#CCBD90'
    }
]

// 主题样式列表
const themeStyleList = [
    { label: '亮色', value: 'light' },
    { label: '暗色', value: 'dark' },
    { label: '跟随系统', value: 'auto' }
]

const changeColor = (color: string) => {
    systemStore.setColorPrimary(color)
}
</script>

<template>
    <a-collapse
        v-model:activeKey="appearanceActiveKey"
        :expand-icon-placement="expandIconPlacement"
    >
        <a-collapse-panel key="1" header="整体风格设置">
            <a-space orientation="vertical">
                <a-radio-group v-model:value="themeStyle" :options="themeStyleList" />
            </a-space>
        </a-collapse-panel>
        <a-collapse-panel key="3" header="紧凑模式">
            <a-switch
                v-model:checked="compactStyle"
                checked-children="开"
                un-checked-children="关"
            />
        </a-collapse-panel>
        <a-collapse-panel key="8" header="快乐工作特效">
            <a-switch
                v-model:checked="happyWorkTheme"
                checked-children="开"
                un-checked-children="关"
            />
        </a-collapse-panel>
        <a-collapse-panel key="9" header="飘雪特效">
            <a-flex vertical :gap="12">
                <a-flex justify="space-between" align="center">
                    <a-switch
                        v-model:checked="snowEnabled"
                        checked-children="开"
                        un-checked-children="关"
                    />
                    <a-button
                        v-if="snowEnabled"
                        type="link"
                        size="small"
                        class="snow-reset-btn"
                        @click="resetSnow"
                    >
                        恢复默认
                    </a-button>
                </a-flex>

                <template v-if="snowEnabled">
                    <a-space wrap size="small">
                        <a-button
                            v-for="preset in snowPresets"
                            :key="preset.label"
                            size="small"
                            @click="applySnowPreset(preset.config)"
                        >
                            {{ preset.label }}
                        </a-button>
                    </a-space>

                    <div class="snow-control-item">
                        <div class="snow-control-header">
                            <span>雪花数量</span>
                            <span class="snow-control-value">{{ snowDensity }}</span>
                        </div>
                        <a-slider v-model:value="snowDensity" :min="20" :max="200" :step="10" />
                    </div>

                    <div class="snow-control-item">
                        <div class="snow-control-header">
                            <span>飘落速度</span>
                            <span class="snow-control-value">{{ snowSpeed.toFixed(1) }}x</span>
                        </div>
                        <a-slider v-model:value="snowSpeed" :min="0.4" :max="2.5" :step="0.1" />
                    </div>

                    <div class="snow-control-item">
                        <div class="snow-control-header">
                            <span>雪花大小</span>
                            <span class="snow-control-value">{{ snowSize.toFixed(1) }}x</span>
                        </div>
                        <a-slider v-model:value="snowSize" :min="0.6" :max="2" :step="0.1" />
                    </div>

                    <div class="snow-control-item">
                        <div class="snow-control-header">
                            <span>风力风向</span>
                            <span class="snow-control-value">{{ snowWind.toFixed(1) }}</span>
                        </div>
                        <a-slider
                            v-model:value="snowWind"
                            :min="-2"
                            :max="2"
                            :step="0.2"
                            :marks="{ '-2': '左风', 0: '无风', 2: '右风' }"
                        />
                    </div>

                    <div class="snow-control-item">
                        <div class="snow-control-header">
                            <span>透明度</span>
                            <span class="snow-control-value">
                                {{ Math.round(snowOpacity * 100) }}%
                            </span>
                        </div>
                        <a-slider v-model:value="snowOpacity" :min="0.2" :max="1" :step="0.05" />
                    </div>

                    <a-flex justify="space-between" align="center" class="snow-interactive-row">
                        <span>鼠标拂雪交互</span>
                        <a-switch
                            v-model:checked="snowInteractive"
                            size="small"
                            checked-children="开"
                            un-checked-children="关"
                        />
                    </a-flex>
                </template>
            </a-flex>
        </a-collapse-panel>
        <a-collapse-panel key="4" header="透明度">
            <a-slider
                v-model:value="bgOpacity"
                :marks="{ 0: '0', 0.8: '0.8', 1: '1' }"
                :min="0"
                :max="1"
                :step="0.1"
            />
        </a-collapse-panel>
        <a-collapse-panel key="7" header="内容宽度百分比">
            <a-slider
                v-model:value="mainContentWidth"
                :marks="{
                    10: '10%',
                    60: '60%',
                    100: '100%'
                }"
                :min="10"
                :max="100"
                :step="10"
            />
        </a-collapse-panel>
        <a-collapse-panel key="2" header="主题色">
            <a-card title="常用主题色" size="small">
                <a-space wrap>
                    <a-tooltip v-for="(item, index) in colorList" :key="index">
                        <template v-slot:title>
                            {{ item.key }}
                        </template>
                        <a-tag
                            class="theme-color-block"
                            variant="solid"
                            :color="item.color"
                            @click="changeColor(item.color)"
                        >
                            <CheckOutlined v-if="item.color === colorPrimary" />
                        </a-tag>
                    </a-tooltip>
                </a-space>
            </a-card>
            <a-divider />
            <a-card title="背景图片调色板" size="small">
                <a-form layout="vertical">
                    <a-form-item label="使用背景图片主色作为主题色">
                        <a-switch
                            v-model:checked="useBgColorPrimary"
                            checked-children="开"
                            un-checked-children="关"
                        />
                    </a-form-item>
                    <a-divider />
                    <a-form-item label="当前背景图">
                        <a-space wrap
                            ><a
                                v-if="backgroundStore.background.url"
                                :href="backgroundStore.background.url"
                                target="_blank"
                                >{{ backgroundStore.background.title }}
                                <ExportOutlined />
                            </a>
                            <a-tooltip title="重新获取调色盘">
                                <a-button
                                    size="small"
                                    type="text"
                                    :icon="h(ReloadOutlined)"
                                    @click="
                                        () => {
                                            backgroundStore.setBgColorPalette(
                                                backgroundStore.background
                                            )
                                        }
                                    "
                                ></a-button> </a-tooltip
                        ></a-space>
                    </a-form-item>
                    <a-spin :spinning="backgroundStore.paletteSpinning">
                        <a-form-item label="主色">
                            <a-tag
                                class="theme-color-block"
                                variant="solid"
                                v-if="backgroundStore.background.dominantColor"
                                :color="backgroundStore.background.dominantColor"
                                @click="changeColor(backgroundStore.background.dominantColor)"
                            >
                                <CheckOutlined
                                    v-if="backgroundStore.background.dominantColor === colorPrimary"
                                />
                            </a-tag>
                        </a-form-item>
                        <a-form-item label="调色盘">
                            <a-space wrap>
                                <a-tag
                                    v-for="(item, index) in backgroundStore.background.palette"
                                    :key="index"
                                    class="theme-color-block"
                                    variant="solid"
                                    :color="item"
                                    @click="changeColor(item)"
                                >
                                    <CheckOutlined v-if="item === colorPrimary" />
                                </a-tag>
                            </a-space>
                        </a-form-item>
                    </a-spin>
                </a-form>
            </a-card>
        </a-collapse-panel>
    </a-collapse>
</template>

<style scoped lang="scss">
.theme-color-block {
    display: flex;
    width: 20px;
    height: 20px;
    cursor: pointer;
    align-items: center;
    justify-content: center;
}

.snow-reset-btn {
    height: auto;
    padding: 0 4px;
}

.snow-control-item {
    display: flex;
    flex-direction: column;
    gap: 2px;

    :deep(.ant-slider) {
        margin: 4px 6px 8px;
    }
}

.snow-control-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 13px;
}

.snow-control-value {
    color: var(--colorTextSecondary);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
}

.snow-interactive-row {
    font-size: 13px;
}

@media (max-width: 767px) {
    .theme-color-block {
        width: 28px;
        height: 28px;
    }
}
</style>
