<script setup lang="ts">
import { BgColorsOutlined, CheckOutlined } from '@ant-design/icons-vue'
import { ref, computed } from 'vue'
import { useSystemStore } from '@/store/modules/SystemStore'
import { useBackgroundStore } from '@/store/modules/BackgroundStore'
import { type CollapseProps } from 'ant-design-vue'
import ExportOutUrl from '@/components/common/ExportOutUrl.vue'
import { colorList, themeStyleList } from './settingConfig'

const systemStore = useSystemStore()
const backgroundStore = useBackgroundStore()

const open = ref(false)

const colorStyle = computed(() => systemStore.colorPrimary)
const themeStyle = computed(() => systemStore.themeStyle)
const opacityValue = ref(systemStore.bgOpacity)
const compactStyle = ref(systemStore.compactStyle)
const expandIconPosition = ref<CollapseProps['expandIconPosition']>('end')
const activeKey = ref(['5'])
const appearanceActiveKey = ref(['1', '2', '3', '4'])

const changeThemeStyle = (e) => {
    const { value } = e.target
    systemStore.setThemeStyle(value)
}

const changeColor = (color) => {
    systemStore.setColorPrimary(color)
}

// 导出 open 属性
defineExpose({
    open
})
</script>

<template>
    <div class="setting-drawer">
        <a-drawer v-model:open="open" title="系统设置" placement="right">
            <a-collapse
                ghost
                :bordered="false"
                v-model:activeKey="activeKey"
                :expand-icon-position="expandIconPosition"
            >
                <a-collapse-panel key="5">
                    <template #header> <BgColorsOutlined /> 外观</template>
                    <a-collapse
                        v-model:activeKey="appearanceActiveKey"
                        :expand-icon-position="expandIconPosition"
                    >
                        <a-collapse-panel key="1" header="整体风格设置">
                            <a-space direction="vertical">
                                <a-radio-group
                                    v-model:value="themeStyle"
                                    @change="changeThemeStyle"
                                    :options="themeStyleList"
                                />
                            </a-space>
                        </a-collapse-panel>
                        <a-collapse-panel key="3" header="紧凑模式">
                            <a-switch
                                v-model:checked="compactStyle"
                                checked-children="开"
                                un-checked-children="关"
                                @change="(checked) => (systemStore.compactStyle = checked)"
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
                                            :color="item.color"
                                            @click="changeColor(item.color)"
                                        >
                                            <CheckOutlined v-if="item.color === colorStyle" />
                                        </a-tag>
                                    </a-tooltip>
                                </a-space>
                            </a-card>
                            <a-divider />
                            <a-card title="背景图片调色板" size="small">
                                <!--                                <export-out-url-->
                                <!--                                    :link="backgroundStore.background.url"-->
                                <!--                                    :content="backgroundStore.background.title"-->
                                <!--                                />-->

                                <a-space wrap>
                                    <a-tag
                                        v-for="(
                                            item, index
                                        ) in backgroundStore.backgroundColorPalette"
                                        :key="index"
                                        class="theme-color-block"
                                        :color="item"
                                        @click="changeColor(item)"
                                    >
                                        <CheckOutlined v-if="item === colorStyle" />
                                    </a-tag>
                                </a-space>
                            </a-card>
                        </a-collapse-panel>
                        <a-collapse-panel key="4" header="透明度">
                            <a-slider
                                v-model:value="opacityValue"
                                @change="(value) => (systemStore.bgOpacity = value)"
                                :min="0.1"
                                :max="1"
                                :step="0.1"
                            />
                        </a-collapse-panel>
                    </a-collapse>
                </a-collapse-panel>
            </a-collapse>
        </a-drawer>
    </div>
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
</style>
