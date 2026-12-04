<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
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

const isUnaffordable = computed(() => {
    if (!props.displayItem || props.simulatedBalance === null) return false
    return props.displayItem.item.finalDelta > props.simulatedBalance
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

const modalImageUrl = computed(() => {
    if (!props.displayItem) return ''
    if (props.displayItem.sectionKey === 'biweekly') {
        return (
            props.displayItem.item.assetsUrl ||
            props.displayItem.item.bakAssetsUrl ||
            props.imageUrl
        )
    }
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

const handleKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && props.open) {
        emit('close')
    }
}

watch(
    () => props.open,
    (val) => {
        if (val) {
            mythicIconSrc.value = LCU_ASSETS.mythicIconUrl
        }
    }
)

onMounted(() => {
    window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
    <Teleport to="body">
        <div
            v-if="open && displayItem"
            class="lcu-modal-mask"
            role="dialog"
            aria-modal="true"
            @click.self="emit('close')"
        >
            <div class="lcu-modal">
                <button
                    type="button"
                    class="lcu-modal-close"
                    aria-label="关闭弹窗"
                    @click="emit('close')"
                >
                    ×
                </button>

                <div class="modal-preview-frame" :class="isCoverImage ? 'cover-img' : 'contain-img'">
                    <img
                        :src="modalImageUrl"
                        :alt="displayItem.displayName"
                        referrerpolicy="no-referrer"
                        @click="handlePreviewClick"
                    />
                    <div v-if="isCoverImage" class="modal-splash-vignette" aria-hidden="true" />
                    <div class="modal-title">{{ displayItem.displayName }}</div>
                </div>

                <div class="modal-body-center">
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
                </div>
            </div>
        </div>
    </Teleport>
</template>

<style lang="scss" scoped>
.lcu-modal-mask {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px;
    background: rgb(0 0 0 / 72%);
}

.lcu-modal {
    position: relative;
    width: 560px;
    max-width: 100%;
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

.modal-preview-frame {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    overflow: hidden;
    background: #010a13;

    img {
        display: block;
        cursor: zoom-in;
    }

    &.cover-img {
        height: 324px;

        img {
            width: 100%;
            height: 100%;
            object-fit: cover;
            object-position: center 20%;
        }
    }

    &.contain-img {
        min-height: 248px;
        padding: 28px 24px 52px;

        img {
            max-width: 220px;
            max-height: 200px;
            object-fit: contain;
        }
    }
}

.modal-splash-vignette {
    position: absolute;
    inset: 0;
    background: linear-gradient(0deg, #010a13 0%, rgb(1 10 19 / 0%) 45%);
    pointer-events: none;
}

.modal-title {
    position: absolute;
    right: 0;
    bottom: 10px;
    left: 0;
    z-index: 2;
    padding: 0 24px;
    color: #f0e6d2;
    font-weight: 700;
    font-size: 22px;
    font-family: 'LoL Display', 'LoL Display CN', 'Microsoft YaHei', serif;
    line-height: 28px;
    letter-spacing: 0.04em;
    text-align: center;
    text-shadow: 0 2px 10px rgb(0 0 0 / 90%);
}

.modal-body-center {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 12px 28px 24px;
    text-align: center;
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
    gap: 4px;
    align-items: center;
    justify-content: center;
    min-width: 104px;
    height: 34px;
    padding: 0 18px;
    color: #cdbe91;
    font-weight: 700;
    font-size: 14px;
    font-family: 'LoL Display', 'LoL Display CN', 'Microsoft YaHei', serif;
    letter-spacing: 0.05em;
    background: #1e2328;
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
        color: #f0e6d2;
        background: linear-gradient(180deg, #1e2328, #433d2b);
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
</style>
