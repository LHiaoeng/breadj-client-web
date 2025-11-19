<script setup lang="ts">
import { h, ref } from 'vue'
import { DeleteOutlined } from '@ant-design/icons-vue'
import { storeToRefs } from 'pinia'
import { useSystemStore } from '@/store/modules/SystemStore'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'
import useCustomShortcutStore from '@/store/modules/CustomShortcutStore'
import { searchEngines } from '@/views/home/homeSettingConfig'
import type { CollapseProps } from 'ant-design-vue'

const systemStore = useSystemStore()
const mainLayoutStore = useMainLayoutStore()
const customShortcutStore = useCustomShortcutStore()

const { defaultSearchEngine } = storeToRefs(systemStore)
const { isShowNewsCard, isShowSearchComponent } = storeToRefs(mainLayoutStore)
const { isShowCustomShortcuts } = storeToRefs(customShortcutStore)

const homeActiveKey = ref(['9', '10', '11'])
const expandIconPosition = ref<CollapseProps['expandIconPosition']>('end')
</script>

<template>
    <a-collapse v-model:activeKey="homeActiveKey" :expand-icon-position="expandIconPosition">
        <a-collapse-panel key="10" header="搜索组件">
            <a-form layout="vertical">
                <a-form-item label="显示搜索组件">
                    <a-switch
                        v-model:checked="isShowSearchComponent"
                        checked-children="开"
                        un-checked-children="关"
                    />
                </a-form-item>
                <a-form-item label="默认搜索引擎">
                    <a-select
                        v-model:value="defaultSearchEngine"
                        :options="
                            searchEngines.map((engine) => ({
                                value: engine.id,
                                label: engine.name
                            }))
                        "
                    />
                </a-form-item>
            </a-form>
        </a-collapse-panel>

        <a-collapse-panel key="9" header="显示热点卡片">
            <a-switch
                v-model:checked="isShowNewsCard"
                checked-children="开"
                un-checked-children="关"
            />
        </a-collapse-panel>
        <a-collapse-panel key="11" header="自定义快捷方式">
            <a-form layout="vertical">
                <a-form-item label="显示自定义快捷方式">
                    <a-switch
                        v-model:checked="isShowCustomShortcuts"
                        checked-children="开"
                        un-checked-children="关"
                    />
                </a-form-item>
                <a-form-item label="删除所有自定义快捷方式">
                    <a-popconfirm
                        title="确定要删除所有自定义快捷方式吗？"
                        ok-text="确定"
                        cancel-text="取消"
                        @confirm="customShortcutStore.clearAllShortcuts()"
                    >
                        <a-button type="primary" danger :icon="h(DeleteOutlined)" size="small">
                            删除
                        </a-button>
                    </a-popconfirm>
                </a-form-item>
            </a-form>
        </a-collapse-panel>
    </a-collapse>
</template>

<style scoped lang="scss"></style>
