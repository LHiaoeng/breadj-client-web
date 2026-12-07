<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { LCU_ASSETS } from '../constants'
import { FALLBACK_PLACEHOLDER_SVG, formatLcuDuration, MYTHIC_ICON_FALLBACK_SVG } from './lcuHelpers'
import type { LcuDisplayItem } from './lcuHelpers'
import { toCorsSafeImageUrl } from './useSectionScreenshot'

interface Props {
    displayItem: LcuDisplayItem
    simulatedBalance: number | null
    timeTick: number
    eager?: boolean
    useCorsProxy?: boolean
}

const props = withDefaults(defineProps<Props>(), {
    eager: false,
    useCorsProxy: false
})

const emit = defineEmits(['select'])

const resolveUrl = (url: string) => (props.useCorsProxy ? toCorsSafeImageUrl(url) : url)

const imgSrc = ref(resolveUrl(props.displayItem.primaryImageUrl))
const fallbackIdx = ref(0)
const chromaIconSrc = ref<string>(resolveUrl(LCU_ASSETS.chromaIconUrl))
const mythicIconSrc = ref<string>(
    props.useCorsProxy ? MYTHIC_ICON_FALLBACK_SVG : LCU_ASSETS.mythicIconUrl
)

watch(
    () => [props.displayItem.primaryImageUrl, props.useCorsProxy],
    () => {
        imgSrc.value = resolveUrl(props.displayItem.primaryImageUrl)
        chromaIconSrc.value = resolveUrl(LCU_ASSETS.chromaIconUrl)
        mythicIconSrc.value = props.useCorsProxy
            ? MYTHIC_ICON_FALLBACK_SVG
            : LCU_ASSETS.mythicIconUrl
        fallbackIdx.value = 0
    }
)

const isUnaffordable = computed(() => {
    if (props.simulatedBalance === null) return false
    return props.displayItem.item.finalDelta > props.simulatedBalance
})

const countdownText = computed(() => {
    // eslint-disable-next-line no-void
    void props.timeTick
    if (props.displayItem.sectionKey !== 'featured' || !props.displayItem.item.endTime) {
        return ''
    }
    return formatLcuDuration(props.displayItem.item.endTime, false)
})

const cardClass = computed(() => {
    const { sectionKey, tileSize, isChroma, isIcon, isEmote, isWard } = props.displayItem
    const isIconLike = isIcon || isWard
    const mediaState = {
        'is-icon-tile': isIconLike,
        'is-emote-tile': !isIconLike && isEmote,
        'is-contain': !isIconLike && !isEmote && isChroma,
        'is-unaffordable': isUnaffordable.value,
        'is-export-card': props.useCorsProxy
    }
    if (sectionKey === 'featured') {
        return ['lcu-card', 'is-featured', `tile-${tileSize}`, mediaState]
    }
    return ['lcu-card', `variant-${sectionKey}`, mediaState]
})

const handleImageError = () => {
    const fallbacks = props.displayItem.fallbackImageUrls
    if (fallbackIdx.value < fallbacks.length) {
        imgSrc.value = resolveUrl(fallbacks[fallbackIdx.value])
        fallbackIdx.value += 1
        return
    }
    if (imgSrc.value !== FALLBACK_PLACEHOLDER_SVG) {
        imgSrc.value = FALLBACK_PLACEHOLDER_SVG
    }
}

const handleChromaIconError = () => {
    const fallback = resolveUrl(LCU_ASSETS.chromaIconFallbackUrl)
    if (chromaIconSrc.value !== fallback) {
        chromaIconSrc.value = fallback
    }
}

const handleMythicIconError = () => {
    if (mythicIconSrc.value !== MYTHIC_ICON_FALLBACK_SVG) {
        mythicIconSrc.value = MYTHIC_ICON_FALLBACK_SVG
    }
}

const handleSelect = () => {
    emit('select', props.displayItem, imgSrc.value)
}
</script>

<template>
    <article
        :class="cardClass"
        tabindex="0"
        @click="handleSelect"
        @keydown.enter.prevent="handleSelect"
        @keydown.space.prevent="handleSelect"
    >
        <!-- 卡片主图（按道具类型统一控制尺寸与裁切，对齐 Riot shoppefront） -->
        <img
            class="card-img"
            :src="imgSrc"
            :alt="displayItem.item.shopItemName"
            :crossorigin="useCorsProxy ? 'anonymous' : undefined"
            referrerpolicy="no-referrer"
            :loading="eager ? 'eager' : 'lazy'"
            decoding="async"
            @error="handleImageError"
        />

        <!-- 精选独立倒计时胶囊 -->
        <div v-if="countdownText" class="countdown-pill">
            <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path
                    fill-rule="evenodd"
                    clip-rule="evenodd"
                    d="M6.99961 13.5896C10.5342 13.5896 13.3996 10.7242 13.3996 7.18955C13.3996 3.65493 10.5342 0.789551 6.99961 0.789551C3.46499 0.789551 0.599609 3.65493 0.599609 7.18955C0.599609 10.7242 3.46499 13.5896 6.99961 13.5896ZM6.99961 11.761C9.52434 11.761 11.571 9.71428 11.571 7.18955C11.571 4.66482 9.52434 2.61812 6.99961 2.61812C4.47488 2.61812 2.42818 4.66482 2.42818 7.18955C2.42818 9.71428 4.47488 11.761 6.99961 11.761Z"
                    fill="currentColor"
                />
                <path
                    fill-rule="evenodd"
                    clip-rule="evenodd"
                    d="M6.08496 4.44678H6.99925L7.54783 6.64108L9.7421 7.18965V8.10393H6.99925L6.69447 7.49439L6.08496 7.18964V6.27537L6.08496 6.27536L6.08496 6.27536V4.44678Z"
                    fill="currentColor"
                />
            </svg>
            <span>{{ countdownText }}</span>
        </div>

        <!-- 悬停解锁图标（Riot 原版 unlock.svg，截图模式不渲染） -->
        <div v-if="!useCorsProxy" class="hover-unlock-badge" aria-hidden="true" />

        <!-- 官方底部暗部遮罩 (.catalog-vignette) -->
        <div class="card-scrim" />

        <!-- 文字与价格层 (.catalog-details-container) -->
        <div class="card-meta">
            <div v-if="displayItem.isChroma" class="chroma-wheel-wrap">
                <img
                    class="chroma-icon"
                    :src="chromaIconSrc"
                    alt=""
                    width="16"
                    height="16"
                    :crossorigin="useCorsProxy ? 'anonymous' : undefined"
                    referrerpolicy="no-referrer"
                    @error="handleChromaIconError"
                />
            </div>
            <div class="card-title">{{ displayItem.displayName }}</div>
            <div class="card-price">
                <img
                    class="me-icon-img"
                    :src="mythicIconSrc"
                    alt=""
                    width="13"
                    height="13"
                    :crossorigin="useCorsProxy ? 'anonymous' : undefined"
                    referrerpolicy="no-referrer"
                    @error="handleMythicIconError"
                />
                <span>{{ displayItem.item.finalDelta }}</span>
            </div>
            <div class="card-insufficient">货币不足</div>
        </div>
    </article>
</template>

<style lang="scss" scoped>
.hover-unlock-badge {
    position: absolute;
    top: 50%;
    left: 50%;
    z-index: 4;
    width: 55px;
    height: 55px;
    background-image: url('https://communitydragon.buguoguo.cn/latest/plugins/rcp-fe-lol-static-assets/global/default/images/shoppefront/assets/default/unlock.svg'),
        url('https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-static-assets/global/default/images/shoppefront/assets/default/unlock.svg');
    background-repeat: no-repeat;
    background-position: center;
    background-size: contain;
    transform: translate(-50%, -50%);
    opacity: 0;
    transition: opacity 400ms ease-in;
    pointer-events: none;
}

.card-title {
    /* stylelint-disable-next-line value-no-vendor-prefix */
    display: -webkit-box;
    padding: 0 12px;
    overflow: hidden;
    color: #f0e6d2;
    font-weight: 400;
    font-size: 14px;
    font-family: var(--font-body);
    line-height: 20px;
    letter-spacing: 0.025em;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    -webkit-font-smoothing: subpixel-antialiased;
}

.lcu-card {
    position: relative;
    box-sizing: border-box;
    width: 100%;
    overflow: hidden;
    text-align: center;
    background: transparent;
    border: 1px solid #1e2328;
    cursor: pointer;
    transition: border-color 180ms ease;

    &:hover,
    &:focus-visible {
        border-image: linear-gradient(180deg, #c8aa6e, #c89b3c) 1;
        outline: none;

        .hover-unlock-badge {
            opacity: 0.7;
        }

        .card-title {
            -webkit-line-clamp: unset;
        }
    }

    .card-img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 50% 20%;
    }

    &.variant-biweekly {
        aspect-ratio: 188 / 392;
    }

    &.variant-weekly {
        aspect-ratio: 1 / 1;

        .card-img {
            object-fit: contain;
            object-position: center;
        }
    }

    &.variant-daily {
        aspect-ratio: 1 / 1;

        .card-img {
            object-fit: contain;
            object-position: center;
        }
    }

    &.is-featured {
        aspect-ratio: 1 / 1;

        &.tile-large-square {
            grid-row: span 2;
            grid-column: span 2;
            aspect-ratio: 1 / 1;
        }

        &.tile-long-tile {
            grid-column: span 2;
            aspect-ratio: 392 / 188;
        }

        &.tile-tall-tile {
            grid-row: span 2;
            aspect-ratio: 188 / 392;
        }
    }

    &.is-contain .card-img {
        object-fit: contain;
        object-position: center;
    }

    &.is-emote-tile .card-img {
        object-fit: contain;
        object-position: center;
    }

    &.is-icon-tile {
        display: flex;
        align-items: stretch;
        justify-content: center;

        .card-img {
            width: 50%;
            height: 100%;
            object-fit: contain;
            object-position: center 20%;
        }
    }
}

.countdown-pill {
    position: absolute;
    top: 5px;
    right: 4px;
    z-index: 4;
    display: inline-flex;
    align-items: center;
    height: 21px;
    padding: 2px 7px 2px 6px;
    color: #000;
    font-weight: 400;
    font-size: 11px;
    font-family: var(--font-body);
    line-height: 16px;
    letter-spacing: 0.025em;
    white-space: nowrap;
    background: #c89b3c;
    border-radius: 25px;
    pointer-events: none;
    -webkit-font-smoothing: subpixel-antialiased;

    svg {
        flex-shrink: 0;
        width: 13px;
        height: 13px;
        margin-right: 3px;
        margin-left: -2px;
    }
}

.card-scrim {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 2;
    width: 100%;
    height: 100%;
    background: linear-gradient(180deg, transparent, 75%, rgb(0 0 0 / 70%));
    pointer-events: none;
}

.card-meta {
    position: absolute;
    right: 0;
    bottom: 12px;
    left: 0;
    z-index: 3;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
}

.chroma-wheel-wrap {
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 3px;

    .chroma-icon {
        display: block;
        width: 16px;
        height: 16px;
    }
}

.card-price {
    display: inline-flex;
    gap: 4px;
    align-items: center;
    justify-content: center;
    height: 16px;
    margin-top: 4px;
    color: #c8aa6e;
    font-weight: 400;
    font-size: 12px;
    font-family: var(--font-body);
    line-height: 16px;
    letter-spacing: 0.025em;
    -webkit-font-smoothing: subpixel-antialiased;

    .me-icon-img {
        display: block;
        width: 13px;
        height: 13px;
    }
}

.card-insufficient {
    display: none;
    margin-top: 0;
    padding: 0 12px;
    color: #ff2345;
    font-weight: 400;
    font-size: 12px;
    font-family: var(--font-body);
    line-height: 16px;
    letter-spacing: 0.025em;
}

.lcu-card.is-unaffordable:hover,
.lcu-card.is-unaffordable:focus-visible {
    .card-price {
        display: none;
    }

    .card-insufficient {
        display: block;
    }
}

@media (max-width: 768px) {
    .lcu-card:not(.is-export-card) {
        .hover-unlock-badge {
            display: none;
        }

        &.variant-biweekly {
            aspect-ratio: 3 / 4;
        }

        &.is-featured {
            &.tile-large-square {
                grid-row: auto;
                aspect-ratio: 16 / 10;
            }

            &.tile-long-tile {
                aspect-ratio: 16 / 9;
            }

            &.tile-tall-tile {
                grid-row: auto;
                aspect-ratio: 3 / 4;
            }
        }

        .countdown-pill {
            top: 4px;
            right: 4px;
            height: 19px;
            padding: 1px 6px 1px 5px;
            font-size: 10px;
            line-height: 15px;
        }

        .card-meta {
            bottom: 8px;
        }

        .card-title {
            padding: 0 8px;
            font-size: 13px;
            line-height: 18px;
        }
    }
}
</style>
