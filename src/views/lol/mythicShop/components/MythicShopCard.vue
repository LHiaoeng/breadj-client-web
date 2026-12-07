<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { MenuProps } from 'antdv-next'
import {
    BarChartOutlined,
    ClockCircleOutlined,
    ExclamationCircleOutlined,
    EyeOutlined,
    MoreOutlined
} from '@antdv-next/icons'
import ChromaColorCircle from '@/components/common/ChromaColorCircle.vue'
import type { ChromasVO } from '@/types/lol/chromas_vo.d'
import { getCategoryTypeName } from '../helpers'
import type { Item } from '../types'
import ItemInfoPopover from './ItemInfoPopover.vue'

interface Props {
    item: Item
    showItemTimer: boolean
    showChromaBg?: boolean
    isMobile?: boolean
    timeText: string
    tencentChromasInfo?: ChromasVO
    tencentChromasLoading?: boolean
    chromaColors?: string[] | null
    chromaLoading?: boolean
    itemStatistics?: any
    itemStatisticsLoading?: boolean
    lastPurchaseTime: string
    itemInfo?: any
    itemInfoLoading?: boolean
    hasSameSeriesChromas: boolean
    previewVisible: boolean
    actionMenu: MenuProps
    // eslint-disable-next-line no-unused-vars
    setImgVisible: (visible: boolean, url?: string) => void
}

const props = defineProps<Props>()

const emit = defineEmits([
    'preview',
    'image-load',
    'hover-statistics',
    'info-popover-change',
    'preview-series-chroma'
])

const FALLBACK_PLACEHOLDER_SVG = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200"><rect width="320" height="200" fill="#e9edf4"/><path d="M160 64 L188 100 L160 136 L132 100 Z" fill="none" stroke="#94a3b8" stroke-width="2.5"/><circle cx="160" cy="100" r="8" fill="#94a3b8" opacity="0.55"/></svg>'
)}`

const cardStyles = {
    body: {
        padding: 'var(--ms-card-body-padding, 12px 14px)'
    }
}

const popoverStyles = {
    root: {
        maxWidth: 'calc(100vw - 24px)'
    }
}

const hasVideoWallpaper = computed(() =>
    Boolean(props.item.wallpaperList?.some((w) => w.type === 2))
)

const videoWallpaperUrl = computed(
    () => props.item.wallpaperList?.find((w) => w.type === 2)?.url || ''
)

const videoPosterImgUrl = computed(
    () => props.item.wallpaperList?.find((w) => w.type === 1)?.url || ''
)

const isChroma = computed(() => props.item.isChromas === '1')
const isWard = computed(() => props.item.categoryType === 'WARD_SKIN')
const isEmote = computed(() => props.item.categoryType === 'EMOTE')
const isIcon = computed(() => props.item.categoryType === 'SUMMONER_ICON')
const isBgShowcase = computed(() => isChroma.value || isWard.value)
const isChromaBgEnabled = computed(() => props.showChromaBg ?? true)
const showBgImage = computed(() => isBgShowcase.value && isChromaBgEnabled.value)
const isLightStage = computed(
    () => isEmote.value || isIcon.value || (isBgShowcase.value && !isChromaBgEnabled.value)
)

const coverClass = computed(() => ({
    'is-stage': isLightStage.value,
    'is-chroma-bg': showBgImage.value,
    'is-fit-height': isEmote.value || isBgShowcase.value,
    'is-icon-contain': isIcon.value
}))

const imageCandidates = computed<string[]>(() => {
    const urls: string[] = []
    if (props.item.assetsUrl) urls.push(props.item.assetsUrl)
    if (props.item.bakAssetsUrl) urls.push(props.item.bakAssetsUrl)

    const primary = props.item.assetsUrl || ''
    if (primary.includes('communitydragon.breadj.com/')) {
        urls.push(
            primary
                .replace('communitydragon.breadj.com/', 'communitydragon.buguoguo.cn/')
                .toLowerCase()
        )
        urls.push(
            primary.replace('communitydragon.breadj.com/', 'raw.communitydragon.org/').toLowerCase()
        )
    }

    return Array.from(new Set(urls.filter(Boolean)))
})

const fallbackIdx = ref(0)
const imgSrc = ref(imageCandidates.value[0] || FALLBACK_PLACEHOLDER_SVG)

watch(
    imageCandidates,
    (list) => {
        fallbackIdx.value = 0
        imgSrc.value = list[0] || FALLBACK_PLACEHOLDER_SVG
    },
    { immediate: true }
)

const handleImageError = () => {
    const nextIdx = fallbackIdx.value + 1
    if (nextIdx < imageCandidates.value.length) {
        fallbackIdx.value = nextIdx
        imgSrc.value = imageCandidates.value[nextIdx]
        return
    }
    if (imgSrc.value !== FALLBACK_PLACEHOLDER_SVG) {
        imgSrc.value = FALLBACK_PLACEHOLDER_SVG
    }
}

const isPrestigeChroma = computed(
    () => isChroma.value && Boolean(props.tencentChromasInfo?.tencentChromas)
)

const typeTagMeta = computed<{ label: string; color: string }>(() => {
    if (isPrestigeChroma.value) return { label: '臻彩', color: 'purple' }
    if (isChroma.value) return { label: '炫彩', color: 'magenta' }
    switch (props.item.categoryType) {
        case 'CHAMPION_SKIN':
            return { label: '皮肤', color: 'gold' }
        case 'WARD_SKIN':
            return { label: '守卫', color: 'geekblue' }
        case 'SUMMONER_ICON':
            return { label: '图标', color: 'cyan' }
        case 'EMOTE':
            return { label: '表情', color: 'blue' }
        case 'NEXUS_FINISHER':
            return { label: '终结特效', color: 'volcano' }
        default:
            return {
                label: getCategoryTypeName(props.item.categoryType) || props.item.categoryType,
                color: 'default'
            }
    }
})

const handleCoverPreview = () => {
    if (hasVideoWallpaper.value) {
        emit('preview', videoPosterImgUrl.value || imgSrc.value)
        return
    }
    emit('preview', imgSrc.value)
}
</script>

<template>
    <a-card class="product-card" variant="outlined" hoverable :styles="cardStyles">
        <template #cover>
            <div class="product-cover" :class="coverClass" @click="handleCoverPreview">
                <video
                    v-if="hasVideoWallpaper"
                    :src="videoWallpaperUrl"
                    autoplay
                    muted
                    loop
                    playsinline
                    class="product-media"
                />
                <img
                    v-else
                    :src="imgSrc"
                    :alt="item.shopItemName"
                    loading="lazy"
                    decoding="async"
                    class="product-media"
                    @load="emit('image-load')"
                    @error="handleImageError"
                />

                <!-- 左上角仅在臻彩时展示高价值状态徽章 -->
                <span v-if="isPrestigeChroma" class="cover-prestige-badge">臻彩</span>

                <!-- 右上角倒计时（仅组内时间不一致时展示，复用 LCU 格式并随封面明暗自适应） -->
                <span
                    v-if="showItemTimer && timeText"
                    class="time-badge"
                    :class="{ 'is-on-stage': coverClass['is-stage'] }"
                >
                    <clock-circle-outlined class="time-badge-icon" />
                    <span>{{ timeText }}</span>
                </span>

                <!-- 底部水平居中炫彩色环 -->
                <div v-if="isChroma" class="chroma-circle-anchor" @click.stop>
                    <ChromaColorCircle
                        :colors="chromaColors"
                        :loading="chromaLoading"
                        :is-mobile="Boolean(isMobile)"
                    />
                </div>
            </div>
        </template>

        <!-- 两段式清爽信息体：标题 + 底栏（价格胶囊 + 轻量操作按钮） -->
        <div class="product-body">
            <div class="product-name-row">
                <a-typography-text
                    class="product-name-text"
                    :ellipsis="{ tooltip: item.shopItemName }"
                >
                    {{ item.shopItemName }}
                </a-typography-text>

                <a-popover
                    v-if="hasSameSeriesChromas"
                    placement="top"
                    :trigger="isMobile ? 'click' : 'hover'"
                    :arrow="{ pointAtCenter: true }"
                    :z-index="950"
                    destroy-on-hidden
                    :styles="popoverStyles"
                    title="同系列臻彩皮肤"
                >
                    <template #content>
                        <a-space direction="vertical">
                            <a-typography-link
                                v-for="chroma in tencentChromasInfo?.sameSeriesTencentChromasList"
                                :key="chroma.instanceId"
                                class="series-chroma-link"
                                @click="
                                    emit(
                                        'preview-series-chroma',
                                        `https://game.gtimg.cn/images/lol/act/a20230715chromahub/skin/site3-${chroma.instanceId}.jpg`
                                    )
                                "
                            >
                                {{ chroma.name }}
                                <eye-outlined />
                            </a-typography-link>
                        </a-space>
                    </template>
                    <exclamation-circle-outlined class="series-icon" />
                </a-popover>
            </div>

            <a-flex
                :vertical="Boolean(isMobile)"
                :justify="isMobile ? 'flex-start' : 'space-between'"
                :align="isMobile ? 'stretch' : 'center'"
                :gap="6"
                class="product-footer"
            >
                <a-flex
                    :gap="6"
                    :justify="isMobile ? 'space-between' : 'flex-start'"
                    align="center"
                    class="footer-meta"
                >
                    <div
                        v-if="item.currency"
                        class="price-pill"
                        :title="`${item.finalDelta} ${item.currency.name}`"
                    >
                        <img
                            :src="item.currency.iconUrl"
                            :alt="item.currency.name"
                            class="currency-icon"
                        />
                        <span class="price">{{ item.finalDelta }}</span>
                    </div>
                    <a-tag :color="typeTagMeta.color" variant="filled" class="type-tag">
                        {{ typeTagMeta.label }}
                    </a-tag>
                </a-flex>

                <a-flex
                    :gap="2"
                    :justify="isMobile ? 'space-around' : 'flex-end'"
                    align="center"
                    class="card-actions"
                >
                    <a-popover
                        placement="top"
                        :trigger="isMobile ? 'click' : 'hover'"
                        :arrow="{ pointAtCenter: true }"
                        :z-index="950"
                        destroy-on-hidden
                        :styles="popoverStyles"
                        :title="`\u201C${item.shopItemName}\u201D统计数据`"
                        @open-change="(v: boolean) => emit('hover-statistics', v)"
                    >
                        <template #content>
                            <a-spin :spinning="itemStatisticsLoading">
                                <div class="statistics-popover">
                                    <a-statistic
                                        title="轮换次数"
                                        :value="itemStatistics?.total || 0"
                                    />
                                    <a-statistic
                                        title="上一次结束购买时间"
                                        :value="lastPurchaseTime"
                                    />
                                    <a-alert
                                        style="margin-top: 10px"
                                        message="统计数据自 2025-09-25 起"
                                        banner
                                    />
                                </div>
                            </a-spin>
                        </template>
                        <a-button
                            type="text"
                            size="small"
                            class="card-action-btn"
                            title="轮换统计"
                            aria-label="轮换统计"
                        >
                            <template #icon>
                                <bar-chart-outlined />
                            </template>
                        </a-button>
                    </a-popover>

                    <ItemInfoPopover
                        v-if="isChroma"
                        :item="item"
                        :show-chroma-bg="isChromaBgEnabled"
                        :is-mobile="Boolean(isMobile)"
                        :tencent-chromas-info="tencentChromasInfo"
                        :tencent-chromas-loading="tencentChromasLoading"
                        :item-info="itemInfo"
                        :item-info-loading="itemInfoLoading"
                        :preview-visible="previewVisible"
                        :set-img-visible="setImgVisible"
                        @popover-change="(v: boolean) => emit('info-popover-change', v)"
                    />

                    <a-dropdown
                        :trigger="isMobile ? ['click'] : ['hover', 'click']"
                        :menu="actionMenu"
                    >
                        <a-button
                            type="text"
                            size="small"
                            class="card-action-btn"
                            title="更多操作"
                            aria-label="更多操作"
                        >
                            <template #icon>
                                <MoreOutlined />
                            </template>
                        </a-button>
                    </a-dropdown>
                </a-flex>
            </a-flex>
        </div>
    </a-card>
</template>

<style lang="scss" scoped>
.card-action-btn,
:deep(.item-info-trigger) {
    width: 26px;
    height: 26px;
    padding: 0;
    color: var(--ms-text-tertiary);
    transition: color 150ms ease, background-color 150ms ease;

    &:hover {
        color: var(--ms-text);
    }
}

.product-card {
    overflow: hidden;
    border-radius: var(--ms-radius-lg);
    transition: box-shadow 200ms ease, border-color 200ms ease;

    &:hover {
        box-shadow: var(--ms-card-hover-shadow);

        .card-action-btn,
        :deep(.item-info-trigger) {
            color: var(--ms-text-secondary);

            &:hover {
                color: var(--ms-text);
            }
        }
    }
}

.product-cover {
    position: relative;
    z-index: 0;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    background: var(--ms-fill-alter);
    cursor: zoom-in;

    .product-media {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 50% 20%;
        transition: transform 260ms ease;
    }

    &:hover .product-media {
        transform: scale(1.03);
    }

    &.is-stage {
        background: radial-gradient(
            circle at 50% 42%,
            var(--ms-stage-highlight) 0%,
            var(--ms-stage-bg) 100%
        );
        border-bottom: 1px solid var(--ms-border);
    }

    &.is-chroma-bg {
        background: url('https://oss.breadj.com/lol/backgrounds/chroma_bg.png') center / cover
            no-repeat;
    }

    &.is-fit-height {
        .product-media {
            width: auto;
            max-width: 100%;
            height: 100%;
            margin: 0 auto;
            padding: 0;
            object-fit: contain;
            object-position: center;
            filter: drop-shadow(var(--ms-stage-drop-shadow));
        }
    }

    &.is-icon-contain {
        .product-media {
            padding: 10px 12px;
            object-fit: contain;
            object-position: center;
            filter: drop-shadow(var(--ms-stage-drop-shadow));
        }
    }
}

.cover-prestige-badge {
    position: absolute;
    top: 8px;
    left: 8px;
    z-index: 2;
    padding: 1px 8px;
    color: #faf5ff;
    font-weight: 600;
    font-size: 11px;
    line-height: 18px;
    background: linear-gradient(135deg, rgb(114 46 209 / 88%), rgb(168 85 247 / 84%));
    border: 1px solid rgb(233 213 255 / 45%);
    border-radius: 999px;
    backdrop-filter: blur(6px);
    pointer-events: none;
}

.time-badge {
    position: absolute;
    top: 8px;
    right: 8px;
    z-index: 2;
    display: inline-flex;
    gap: 4px;
    align-items: center;
    padding: 1px 8px;
    color: #fff;
    font-weight: 500;
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    line-height: 18px;
    background: rgb(15 23 42 / 56%);
    border: 1px solid rgb(255 255 255 / 14%);
    border-radius: 999px;
    backdrop-filter: blur(6px);
    pointer-events: none;

    &.is-on-stage {
        color: var(--ms-stage-pill-text);
        background: var(--ms-stage-pill-bg);
        border-color: var(--ms-stage-pill-border);
    }
}

.time-badge-icon {
    font-size: 10px;
    opacity: 0.9;
}

.chroma-circle-anchor {
    position: static;
}

.product-body {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.product-name-row {
    display: flex;
    gap: 6px;
    align-items: center;
    min-width: 0;
}

.product-name-text {
    flex: 1;
    min-width: 0;
    color: var(--ms-text);
    font-weight: 600;
    font-size: 14px;
    line-height: 22px;
}

.series-icon {
    flex-shrink: 0;
    color: var(--ms-error);
    cursor: pointer;
}

.series-chroma-link {
    word-break: break-word;
}

.product-footer {
    min-height: 26px;
}

.footer-meta {
    min-width: 0;
}

.type-tag {
    margin: 0;
    padding: 0 7px;
    font-weight: 500;
    font-size: 11px;
    line-height: 20px;
    border-radius: 6px;
}

.price-pill {
    display: inline-flex;
    gap: 5px;
    align-items: center;
    padding: 2px 9px 2px 6px;
    background: var(--ms-price-bg);
    border: 1px solid var(--ms-price-border);
    border-radius: 999px;

    .currency-icon {
        display: block;
        width: 15px;
        height: 15px;
    }

    .price {
        color: var(--ms-price-text);
        font-weight: 700;
        font-size: 14px;
        font-variant-numeric: tabular-nums;
        line-height: 18px;
    }
}

.card-actions {
    flex-shrink: 0;
}

.statistics-popover {
    min-width: 227px;
}

@media (max-width: 767px) {
    .cover-prestige-badge {
        display: none;
    }

    .time-badge {
        top: 6px;
        right: 6px;
        gap: 3px;
        padding: 0 6px;
        font-size: 10px;
        line-height: 16px;
    }

    .product-body {
        gap: 8px;
    }

    .product-name-text {
        font-size: 13px;
        line-height: 19px;
    }

    .footer-meta {
        width: 100%;
    }

    .price-pill {
        gap: 4px;
        padding: 1px 7px 1px 5px;

        .currency-icon {
            width: 14px;
            height: 14px;
        }

        .price {
            font-size: 13px;
            line-height: 17px;
        }
    }

    .type-tag {
        padding: 0 6px;
        font-size: 10px;
        line-height: 18px;
    }

    .card-actions {
        width: 100%;
        padding-top: 6px;
        border-top: 1px solid var(--ms-border);
    }

    .card-action-btn,
    :deep(.item-info-trigger) {
        width: 34px;
        height: 26px;
    }

    .statistics-popover {
        min-width: 196px;
        max-width: calc(100vw - 48px);

        :deep(.ant-statistic-title) {
            margin-bottom: 2px;
            font-size: 12px;
        }

        :deep(.ant-statistic-content) {
            font-size: 18px;
        }
    }
}
</style>
