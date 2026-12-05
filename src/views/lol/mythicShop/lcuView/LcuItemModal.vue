<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { LCU_ASSETS } from '../constants'
import { MYTHIC_ICON_FALLBACK_SVG } from './lcuHelpers'
import type { LcuDisplayItem } from './lcuHelpers'

interface Props {
    open: boolean
    displayItem: LcuDisplayItem | null
    imageUrl: string
    simulatedBalance: number | null
}

const props = defineProps<Props>()

const emit = defineEmits(['close', 'preview-image'])

const mythicIconSrc = ref<string>(LCU_ASSETS.mythicIconUrl)

const modalVisible = computed(() => props.open && Boolean(props.displayItem))

const isUnaffordable = computed(() => {
    if (!props.displayItem || props.simulatedBalance === null) return false
    return props.displayItem.item.finalDelta > props.simulatedBalance
})

const newBalance = computed<number | null>(() => {
    if (!props.displayItem || props.simulatedBalance === null || isUnaffordable.value) return null
    return props.simulatedBalance - props.displayItem.item.finalDelta
})

const isCoverImage = computed(() => {
    if (!props.displayItem) return true
    const { sectionKey, isChroma, isIcon, isEmote, isWard } = props.displayItem
    return (
        (sectionKey === 'featured' || sectionKey === 'biweekly') &&
        !isChroma &&
        !isIcon &&
        !isEmote &&
        !isWard
    )
})

/**
 * 按客户端实机截图（image_9d7cfb.jpg / image_ee6622.png / image_ee62fd.png / image_ee663f.png）：
 * 仅皮肤与炫彩显示「不可在经典模式启用。」，表情与图标不显示该提示。
 */
const showClassicDisclaimer = computed(() => {
    if (!props.displayItem) return false
    const { isChroma, isIcon, isEmote, isWard, isFinisher } = props.displayItem
    return (
        isChroma ||
        (props.displayItem.item.categoryType === 'CHAMPION_SKIN' &&
            !isIcon &&
            !isEmote &&
            !isWard &&
            !isFinisher)
    )
})

const modalImageUrl = computed(() => {
    if (!props.displayItem) return ''
    return props.imageUrl || props.displayItem.primaryImageUrl
})

const handleMythicIconError = () => {
    if (mythicIconSrc.value !== MYTHIC_ICON_FALLBACK_SVG) {
        mythicIconSrc.value = MYTHIC_ICON_FALLBACK_SVG
    }
}

const handlePreviewClick = () => {
    if (!modalImageUrl.value) return
    emit('preview-image', modalImageUrl.value)
}

watch(
    () => props.open,
    (val) => {
        if (val) {
            mythicIconSrc.value = LCU_ASSETS.mythicIconUrl
        }
    }
)
</script>

<template>
    <a-modal
        :open="modalVisible"
        :footer="null"
        :closable="false"
        :width="560"
        centered
        destroy-on-close
        wrap-class-name="lcu-hextech-modal-wrap"
        :mask-style="{ background: 'rgb(0 0 0 / 72%)' }"
        @cancel="emit('close')"
    >
        <div v-if="displayItem" class="lcu-modal">
            <button
                type="button"
                class="lcu-modal-close"
                aria-label="关闭弹窗"
                @click="emit('close')"
            >
                ×
            </button>

            <!-- 皮肤/终结特效：满宽原画 + 底部渐隐 + 叠加居中标题 -->
            <div v-if="isCoverImage" class="modal-preview-frame cover-img">
                <img
                    :src="modalImageUrl"
                    :alt="displayItem.displayName"
                    referrerpolicy="no-referrer"
                    @click="handlePreviewClick"
                />
                <div class="modal-splash-vignette" aria-hidden="true" />
                <div class="modal-title is-overlay">{{ displayItem.displayName }}</div>
            </div>

            <!-- 炫彩/表情/图标：居中独立图（200×200）+ 下方独立标题 -->
            <div v-else class="modal-tile-header">
                <img
                    class="modal-tile-img"
                    :src="modalImageUrl"
                    :alt="displayItem.displayName"
                    referrerpolicy="no-referrer"
                    @click="handlePreviewClick"
                />
                <div class="modal-title">{{ displayItem.displayName }}</div>
            </div>

            <div class="modal-body-center">
                <p v-if="showClassicDisclaimer" class="modal-disclaimer">不可在经典模式启用。</p>
                <div v-if="isUnaffordable" class="modal-error-line">货币不足</div>

                <div class="modal-buy-row">
                    <button
                        type="button"
                        class="lcu-hextech-btn modal-buy-btn"
                        :disabled="isUnaffordable"
                        @click="handlePreviewClick"
                    >
                        <img
                            class="me-icon-img"
                            :src="mythicIconSrc"
                            alt=""
                            width="16"
                            height="16"
                            referrerpolicy="no-referrer"
                            @error="handleMythicIconError"
                        />
                        <span class="modal-price-num">{{ displayItem.item.finalDelta }}</span>
                    </button>
                </div>

                <!-- 余额充足时展示客户端原版「新余额」行 -->
                <div v-if="newBalance !== null" class="modal-new-balance">
                    <span>新余额：</span>
                    <img
                        class="balance-icon"
                        :src="mythicIconSrc"
                        alt=""
                        width="13"
                        height="13"
                        referrerpolicy="no-referrer"
                        @error="handleMythicIconError"
                    />
                    <span>{{ newBalance }}</span>
                </div>
            </div>
        </div>
    </a-modal>
</template>

<style lang="scss" scoped>
.lcu-modal {
    position: relative;
    width: 100%;
    padding: 0;
    overflow: visible;
    color: #f0e6d2;
    background: #010a13;
    border: 2px solid #463714;
    box-shadow: 0 24px 64px rgb(0 0 0 / 92%), inset 0 0 0 1px rgb(200 170 110 / 14%);
}

.lcu-modal-close {
    position: absolute;
    top: -15px;
    right: -15px;
    z-index: 10;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    color: #cdbe91;
    font-weight: 400;
    font-size: 18px;
    line-height: 1;
    background: #1e2328;
    border: 2px solid #785a28;
    border-radius: 50%;
    box-shadow: 0 2px 10px rgb(0 0 0 / 85%), inset 0 0 0 1px rgb(200 170 110 / 25%);
    cursor: pointer;
    transition: all 140ms ease;

    &:hover {
        color: #f0e6d2;
        background: #2b323a;
        border-color: #c8aa6e;
    }
}

.modal-preview-frame.cover-img {
    position: relative;
    width: 100%;
    height: 324px;
    overflow: hidden;
    background: #010a13;

    img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 20%;
        cursor: zoom-in;
    }
}

.modal-tile-header {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 32px 24px 8px;
}

.modal-tile-img {
    display: block;
    max-width: 200px;
    max-height: 200px;
    margin-bottom: 22px;
    object-fit: contain;
    cursor: zoom-in;
}

.modal-splash-vignette {
    position: absolute;
    inset: 0;
    background: linear-gradient(0deg, #010a13 0%, rgb(1 10 19 / 0%) 45%);
    pointer-events: none;
}

.modal-title {
    padding: 0 24px;
    color: #f0e6d2;
    font-weight: 700;
    font-size: 22px;
    font-family: 'LoL Display', 'LoL Display CN', 'Microsoft YaHei', serif;
    line-height: 28px;
    letter-spacing: 0.04em;
    text-align: center;

    &.is-overlay {
        position: absolute;
        right: 0;
        bottom: 10px;
        left: 0;
        z-index: 2;
        text-shadow: 0 2px 10px rgb(0 0 0 / 90%);
    }
}

.modal-body-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 10px 28px 26px;
    text-align: center;
}

.modal-disclaimer {
    margin: 0 0 12px;
    color: #a09b8c;
    font-weight: 400;
    font-size: 14px;
    font-family: 'LoL Body', 'LoL Body CN', 'Microsoft YaHei', sans-serif;
    line-height: 20px;
}

.modal-error-line {
    margin-bottom: 12px;
    color: #ff2345;
    font-weight: 400;
    font-size: 14px;
    font-family: 'LoL Body', 'LoL Body CN', 'Microsoft YaHei', sans-serif;
    line-height: 20px;
}

.modal-buy-row {
    display: flex;
    align-items: center;
    justify-content: center;
}

.lcu-hextech-btn {
    display: inline-flex;
    gap: 5px;
    align-items: center;
    justify-content: center;
    min-width: 104px;
    height: 34px;
    padding: 0 20px;
    color: #f0e6d2;
    font-weight: 700;
    font-size: 14px;
    font-family: 'LoL Display', 'LoL Display CN', 'Microsoft YaHei', serif;
    letter-spacing: 0.05em;
    background: linear-gradient(180deg, #5c4924 0%, #3b2e16 100%);
    border: 2px solid transparent;
    border-image: linear-gradient(180deg, #c8aa6e, #785a28) 1;
    cursor: pointer;
    transition: all 160ms ease;

    &:disabled {
        color: #5c5b57;
        background: #1e2328;
        border: 2px solid #5c5b57;
        border-image: none;
        cursor: not-allowed;
    }

    &:hover:not(:disabled) {
        color: #fff;
        background: linear-gradient(180deg, #6e572b 0%, #4b3a1c 100%);
        border-image: linear-gradient(180deg, #f0e6d2, #c89b3c) 1;
    }

    .me-icon-img {
        display: block;
        width: 16px;
        height: 16px;
        transform: translateY(-0.5px);
    }

    .modal-price-num {
        line-height: 1;
    }
}

.modal-new-balance {
    display: inline-flex;
    gap: 3px;
    align-items: center;
    justify-content: center;
    margin-top: 13px;
    color: #a09b8c;
    font-weight: 400;
    font-size: 12px;
    font-family: 'LoL Body', 'LoL Body CN', 'Microsoft YaHei', sans-serif;
    line-height: 16px;
    letter-spacing: 0.025em;

    .balance-icon {
        display: block;
        width: 13px;
        height: 13px;
        margin-left: 2px;
        transform: translateY(-0.5px);
    }
}

@media (max-width: 640px) {
    .lcu-modal-close {
        top: 8px;
        right: 8px;
        width: 32px;
        height: 32px;
    }

    .modal-preview-frame.cover-img {
        height: 220px;
    }

    .modal-tile-header {
        padding: 28px 16px 8px;
    }

    .modal-tile-img {
        max-width: 160px;
        max-height: 160px;
        margin-bottom: 16px;
    }

    .modal-title {
        padding: 0 16px;
        font-size: 18px;
        line-height: 24px;
    }

    .modal-body-center {
        padding: 10px 18px 22px;
    }
}
</style>
