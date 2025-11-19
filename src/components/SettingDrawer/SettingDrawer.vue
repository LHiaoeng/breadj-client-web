<script setup lang="ts">
import { h, ref } from 'vue'
import {
    BgColorsOutlined,
    PictureOutlined,
    HomeOutlined,
    DeleteOutlined,
    QuestionCircleOutlined,
    SoundOutlined
} from '@ant-design/icons-vue'
import { useSystemStore } from '@/store/modules/SystemStore'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'
import useCustomShortcutStore from '@/store/modules/CustomShortcutStore'
import { storeToRefs } from 'pinia'
import weChatPaymentCode from '@/assets/pic/payment/WeChat_Payment_Code.jpg'
import weChatAppreciationCode from '@/assets/pic/payment/WeChat_Appreciation_Code.jpg'
import alipayPaymentCode from '@/assets/pic/payment/Alipay_Payment_Code.jpg'
import alipayRedEnvelopeCode from '@/assets/pic/payment/Alipay_Red_Envelope_Code.jpg'
import Coffee from '@/components/common/Coffee.vue'
import SponsorList from '@/components/common/SponsorList.vue'
import BackgroundSetting from '@/components/SettingDrawer/BackgroundSetting.vue'
import AppearanceSetting from '@/components/SettingDrawer/AppearanceSetting.vue'
import TTSSetting from '@/components/SettingDrawer/TTSSetting.vue'
import { searchEngines } from '@/views/home/homeSettingConfig'

const systemStore = useSystemStore()
const mainLayoutStore = useMainLayoutStore()
const customShortcutStore = useCustomShortcutStore()

const open = ref(false)

const { defaultSearchEngine } = storeToRefs(systemStore)
const { isShowNewsCard, isShowSearchComponent } = storeToRefs(mainLayoutStore)
const { isShowCustomShortcuts } = storeToRefs(customShortcutStore)

const activeKey = ref(['5', '6', '8', '12', '13'])
const homeActiveKey = ref(['9', '10', '11'])

const paymentCodes = {
    weChatPaymentCode,
    weChatAppreciationCode,
    alipayPaymentCode,
    alipayRedEnvelopeCode
}
const openCoffeeModal = ref<boolean>(false)
const openSponsorModal = ref<boolean>(false)

const showCoffeeModal = () => {
    openCoffeeModal.value = true
}

const showSponsorModal = () => {
    openSponsorModal.value = true
}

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
                    <a-collapse
                        v-model:activeKey="homeActiveKey"
                        :expand-icon-position="expandIconPosition"
                    >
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
                                        <a-button
                                            type="primary"
                                            danger
                                            :icon="h(DeleteOutlined)"
                                            size="small"
                                        >
                                            删除
                                        </a-button>
                                    </a-popconfirm>
                                </a-form-item>
                            </a-form>
                        </a-collapse-panel>
                    </a-collapse>
                </a-collapse-panel>

                <!-- TTS设置面板 -->
                <a-collapse-panel key="13">
                    <template #header> <SoundOutlined /> TTS语音服务</template>
                    <TTSSetting />
                </a-collapse-panel>
            </a-collapse>

            <a-divider />

            <!-- 赞助部分 -->
            <a-card class="gift_card" title="赞助">
                <a-modal
                    v-model:open="openCoffeeModal"
                    :width="800"
                    :body-style="{ height: '600px' }"
                    :footer="null"
                    title="For The Love Of Coffee"
                >
                    <Coffee />
                </a-modal>
                <a-modal
                    v-model:open="openSponsorModal"
                    :width="800"
                    :footer="null"
                    title="赞助列表"
                >
                    <SponsorList />
                </a-modal>
                <a-space class="gift_header" direction="vertical">
                    <span>
                        如果您觉得本网站不错，可以请站长喝杯<a-tooltip title="了解一下咖啡">
                            <span class="coffee-emoji" @click="showCoffeeModal">咖啡☕</span>
                        </a-tooltip>
                    </span>
                    <a-button type="dashed" block @click="showSponsorModal">赞助列表</a-button>
                </a-space>

                <a-card-grid>
                    <a-image :src="paymentCodes.weChatPaymentCode" alt="维修收款码"
                /></a-card-grid>
                <a-card-grid
                    ><a-image :src="paymentCodes.weChatAppreciationCode" alt="微信赞赏码"
                /></a-card-grid>
                <a-card-grid
                    ><a-image :src="paymentCodes.alipayPaymentCode" alt="支付宝收款码"
                /></a-card-grid>
                <a-card-grid
                    ><a-image :src="paymentCodes.alipayRedEnvelopeCode" alt="支付宝扫码领红包"
                /></a-card-grid>
            </a-card>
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

.gift_card {
    .gift_header {
        width: 100%;
        padding: 6px;

        span {
            font-size: 13px;

            .coffee-emoji {
                cursor: pointer;
                text-decoration: underline;
                text-decoration-style: dashed;
                text-underline-offset: 4px;
            }
        }
    }

    :deep(.ant-card-grid) {
        width: 50%;
        padding: 6px;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    img {
        width: 100%;
        height: auto; // 保持图片的宽高比
    }
}
</style>
