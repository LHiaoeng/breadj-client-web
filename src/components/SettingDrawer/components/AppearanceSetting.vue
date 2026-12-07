<script setup lang="ts">
import { h, ref } from 'vue'
import { CheckOutlined, ExportOutlined, ReloadOutlined } from '@antdv-next/icons'
import { storeToRefs } from 'pinia'
import { useSystemStore } from '@/store/modules/SystemStore'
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
const appearanceActiveKey = ref(['1', '2', '3', '4', '7', '8'])

// 主题颜色列表
const colorList = [
    {
        key: '拂晓蓝（默认）',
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

@media (max-width: 767px) {
    .theme-color-block {
        width: 28px;
        height: 28px;
    }
}
</style>
