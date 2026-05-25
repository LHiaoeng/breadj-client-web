<script setup lang="ts">
import { h, ref } from 'vue'
import {
    BgColorsOutlined,
    PictureOutlined,
    HomeOutlined,
    QuestionCircleOutlined,
    SoundOutlined,
    DatabaseOutlined
} from '@ant-design/icons-vue'
import { useSystemStore } from '@/store/modules/SystemStore'
import BackgroundSetting from '@/components/SettingDrawer/components/BackgroundSetting.vue'
import AppearanceSetting from '@/components/SettingDrawer/components/AppearanceSetting.vue'
import TTSSetting from '@/components/SettingDrawer/components/TTSSetting.vue'
import HomeSetting from '@/components/SettingDrawer/components/HomeSetting.vue'
import PreferenceManagement from '@/components/SettingDrawer/components/PreferenceManagement.vue'
import SponsorCard from '@/components/SettingDrawer/components/SponsorCard.vue'
import type { CollapseProps } from 'ant-design-vue'

const systemStore = useSystemStore()

const open = ref(false)
const activeKey = ref(['5', '6', '8', '12', '13', '14'])
const expandIconPosition = ref<CollapseProps['expandIconPosition']>('end')

// 重新开启引导
const restartTour = () => {
    systemStore.setShowTour(true)
    // 关闭设置抽屉
    open.value = false
}

// 导出 open 属性
defineExpose({
    open
})
</script>

<template>
    <div class="setting-drawer">
        <a-drawer v-model:open="open" title="偏好设置" placement="right">
            <a-collapse v-model:activeKey="activeKey" :expand-icon-position="expandIconPosition">
                <!-- 页面引导面板 -->
                <a-collapse-panel key="12" header="页面引导">
                    <a-button type="primary" :icon="h(QuestionCircleOutlined)" @click="restartTour">
                        开始漫游式引导
                    </a-button>
                </a-collapse-panel>

                <!-- 外观设置面板 -->
                <a-collapse-panel key="5">
                    <template #header> <BgColorsOutlined /> 外观</template>
                    <AppearanceSetting />
                </a-collapse-panel>

                <!-- 背景图设置面板 -->
                <a-collapse-panel key="6">
                    <template #header> <PictureOutlined /> 背景图</template>
                    <BackgroundSetting />
                </a-collapse-panel>

                <!-- 自定义主页面板 -->
                <a-collapse-panel key="8">
                    <template #header> <HomeOutlined /> 自定义主页</template>
                    <HomeSetting />
                </a-collapse-panel>

                <!-- TTS设置面板 -->
                <a-collapse-panel key="13">
                    <template #header> <SoundOutlined /> TTS语音服务</template>
                    <TTSSetting />
                </a-collapse-panel>

                <!-- 配置管理面板 -->
                <a-collapse-panel key="14">
                    <template #header> <DatabaseOutlined /> 配置管理</template>
                    <PreferenceManagement />
                </a-collapse-panel>
            </a-collapse>

            <a-divider />

            <!-- 赞助部分 -->
            <SponsorCard />
        </a-drawer>
    </div>
</template>

<style scoped lang="scss"></style>
