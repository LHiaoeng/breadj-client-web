<script setup lang="ts">
import { h, ref } from 'vue'
import {
    BgColorsOutlined,
    PictureOutlined,
    HomeOutlined,
    QuestionCircleOutlined,
    SoundOutlined
} from '@ant-design/icons-vue'
import { useSystemStore } from '@/store/modules/SystemStore'
import BackgroundSetting from '@/components/SettingDrawer/BackgroundSetting.vue'
import AppearanceSetting from '@/components/SettingDrawer/AppearanceSetting.vue'
import TTSSetting from '@/components/SettingDrawer/TTSSetting.vue'
import HomeSetting from '@/components/SettingDrawer/HomeSetting.vue'
import SponsorCard from '@/components/SettingDrawer/SponsorCard.vue'

const systemStore = useSystemStore()

const open = ref(false)

const activeKey = ref(['5', '6', '8', '12', '13'])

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
                    <background-setting />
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
            </a-collapse>

            <a-divider />

            <!-- 赞助部分 -->
            <SponsorCard />
        </a-drawer>
    </div>
</template>

<style scoped lang="scss"></style>
