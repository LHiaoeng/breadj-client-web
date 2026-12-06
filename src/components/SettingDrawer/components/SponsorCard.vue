<script setup lang="ts">
import { ref } from 'vue'
import Coffee from '@/components/common/Coffee.vue'
import SponsorList from '@/components/common/SponsorList.vue'
import weChatPaymentCode from '@/assets/pic/payment/WeChat_Payment_Code.jpg'
import weChatAppreciationCode from '@/assets/pic/payment/WeChat_Appreciation_Code.jpg'
import alipayPaymentCode from '@/assets/pic/payment/Alipay_Payment_Code.jpg'
import alipayRedEnvelopeCode from '@/assets/pic/payment/Alipay_Red_Envelope_Code.jpg'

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
</script>

<template>
    <a-card class="gift_card" title="赞助">
        <a-modal
            v-model:open="openCoffeeModal"
            centered
            width="min(800px, calc(100vw - 24px))"
            :styles="{ body: { height: 'min(600px, 72dvh)', overflow: 'auto' } }"
            :footer="null"
            title="For The Love Of Coffee"
        >
            <Coffee />
        </a-modal>
        <a-modal
            v-model:open="openSponsorModal"
            centered
            width="min(800px, calc(100vw - 24px))"
            :styles="{ body: { maxHeight: '72dvh', overflow: 'auto' } }"
            :footer="null"
            title="赞助列表"
        >
            <SponsorList />
        </a-modal>
        <a-space class="gift_header" orientation="vertical">
            <span>
                如果您觉得本网站不错，可以请站长喝杯<a-tooltip title="了解一下咖啡">
                    <span class="coffee-emoji" @click="showCoffeeModal">咖啡☕</span>
                </a-tooltip>
            </span>
            <a-button type="dashed" block @click="showSponsorModal">赞助列表</a-button>
        </a-space>

        <a-card-grid>
            <a-image :src="paymentCodes.weChatPaymentCode" alt="微信收款码" />
        </a-card-grid>
        <a-card-grid>
            <a-image :src="paymentCodes.weChatAppreciationCode" alt="微信赞赏码" />
        </a-card-grid>
        <a-card-grid>
            <a-image :src="paymentCodes.alipayPaymentCode" alt="支付宝收款码" />
        </a-card-grid>
        <a-card-grid>
            <a-image :src="paymentCodes.alipayRedEnvelopeCode" alt="支付宝扫码领红包" />
        </a-card-grid>
    </a-card>
</template>

<style scoped lang="scss">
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
        display: flex;
        align-items: center;
        justify-content: center;
        width: 50%;
        padding: 6px;
    }

    img {
        width: 100%;
        height: auto;
    }
}
</style>
