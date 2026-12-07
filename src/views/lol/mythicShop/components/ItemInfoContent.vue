<template>
    <div
        class="item-info-popover"
        :class="{
            'is-chromas': item.isChromas === '1',
            'is-mobile': Boolean(isMobile)
        }"
    >
        <!-- 加载态：固定高度，避免数据到达前闪现空态或触发弹层跳动 -->
        <div v-if="isLoading" class="loading-state">
            <a-spin />
        </div>

        <!-- 炫彩皮肤：同系列炫彩展示 -->
        <div
            v-else-if="item.isChromas === '1' && tencentChromasInfo && totalChromaCount > 0"
            class="chromas-section"
        >
            <div class="chromas-scroll">
                <div class="chromas-grid">
                    <!-- 当前商品（基础炫彩项） -->
                    <a-tooltip
                        v-if="pbeBaseInfo"
                        :open="isMobile ? false : undefined"
                        placement="top"
                        :mouse-enter-delay="0.25"
                        :z-index="960"
                        :styles="tooltipStyles"
                    >
                        <template #title>
                            <div class="chroma-tooltip-content">
                                <div class="chroma-tooltip-name">
                                    {{ pbeBaseInfo.name }}
                                </div>
                                <div
                                    v-if="pbeBaseInfo.descriptions?.length"
                                    class="chroma-tooltip-desc"
                                >
                                    {{ pbeBaseInfo.descriptions[0].description }}
                                </div>
                            </div>
                        </template>
                        <div
                            class="chroma-item current"
                            @click="
                                emit(
                                    'preview',
                                    pbeBaseInfo.contentId,
                                    tencentChromasInfo?.tencentChromas ?? false
                                )
                            "
                        >
                            <div class="chroma-thumb" :class="{ 'is-plain-bg': !showBgImage }">
                                <img
                                    :src="
                                        getChromaImageUrl(
                                            pbeBaseInfo.contentId,
                                            tencentChromasInfo?.tencentChromas ?? false
                                        )
                                    "
                                    :alt="pbeBaseInfo.name"
                                    loading="lazy"
                                    decoding="async"
                                    class="chroma-img"
                                />
                                <img
                                    v-if="
                                        tencentChromasInfo?.tencentChromas &&
                                        tencentChromasInfo?.prestigeChromasTagImgUrl
                                    "
                                    :src="tencentChromasInfo.prestigeChromasTagImgUrl"
                                    alt=""
                                    class="badge-img"
                                />
                                <div class="current-indicator">当前</div>
                            </div>
                            <div class="chroma-name">{{ pbeBaseInfo.name }}</div>
                        </div>
                    </a-tooltip>

                    <!-- 同系列炫彩项 -->
                    <a-tooltip
                        v-for="chroma in orderedChromasList"
                        :key="chroma.contentId"
                        :open="isMobile ? false : undefined"
                        placement="top"
                        :mouse-enter-delay="0.25"
                        :z-index="960"
                        :styles="tooltipStyles"
                    >
                        <template #title>
                            <div class="chroma-tooltip-content">
                                <div class="chroma-tooltip-name">
                                    {{
                                        `${chroma.name}${
                                            chroma.prestigeChromasTagName
                                                ? `（${chroma.prestigeChromasTagName}）`
                                                : ''
                                        }`
                                    }}
                                </div>
                                <div v-if="chroma.descriptions?.length" class="chroma-tooltip-desc">
                                    {{ chroma.descriptions[0].description }}
                                </div>
                            </div>
                        </template>
                        <div
                            class="chroma-item"
                            :class="{ 'is-tencent': chroma.isTencentChroma }"
                            @click="emit('preview', chroma.contentId, chroma.isTencentChroma)"
                        >
                            <div class="chroma-thumb" :class="{ 'is-plain-bg': !showBgImage }">
                                <img
                                    :src="getChromaImageUrl(chroma.contentId, false)"
                                    :alt="chroma.name"
                                    loading="lazy"
                                    decoding="async"
                                    class="chroma-img"
                                />
                                <img
                                    v-if="chroma.isTencentChroma && chroma.prestigeChromasTagImgUrl"
                                    :src="chroma.prestigeChromasTagImgUrl"
                                    alt=""
                                    class="badge-img"
                                />
                            </div>
                            <div class="chroma-name">{{ chroma.name }}</div>
                        </div>
                    </a-tooltip>
                </div>
            </div>
        </div>

        <!-- 非炫彩商品信息 -->
        <div v-else-if="itemInfo" class="info-section">
            <div class="info-row">
                <span class="info-label">商品名称</span>
                <span class="info-value">{{ itemInfo.name }}</span>
            </div>
            <div class="info-row">
                <span class="info-label">商品类型</span>
                <span class="info-value">{{ itemInfo.category }}</span>
            </div>
            <div class="info-row">
                <span class="info-label">价格</span>
                <span class="info-value highlight">
                    {{ itemInfo.price }} {{ itemInfo.currency }}
                </span>
            </div>
        </div>

        <!-- 无数据 -->
        <a-empty v-else description="暂无详细信息" :image-style="{ height: '40px' }" />
    </div>
</template>

<script setup lang="ts">
import type { ChromasVO } from '@/types/lol/chromas_vo.d'
import type { Item } from '../types'

defineProps<{
    item: Item
    isLoading: boolean
    showBgImage: boolean
    isMobile?: boolean
    tencentChromasInfo?: ChromasVO
    pbeBaseInfo: any
    orderedChromasList: any[]
    totalChromaCount: number
    itemInfo?: any
    // eslint-disable-next-line no-unused-vars
    getChromaImageUrl: (instanceId: string, isTencentChroma?: boolean) => string
}>()

const emit = defineEmits<{
    // eslint-disable-next-line no-unused-vars
    (e: 'preview', instanceId: string, isTencentChroma?: boolean): void
}>()

const tooltipStyles = {
    root: {
        pointerEvents: 'none' as const,
        maxWidth: '260px'
    }
}
</script>

<style scoped lang="scss">
.item-info-popover {
    min-width: 240px;
    max-width: 340px;

    &.is-chromas {
        width: 468px;
        max-width: calc(100vw - 48px);
    }
}

.loading-state {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 180px;
}

.chromas-scroll {
    max-height: min(360px, 55vh);
    padding-right: 4px;
    overflow-y: auto;
    overscroll-behavior: contain;
}

.chromas-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 10px;
}

.item-info-popover.is-mobile {
    width: 100%;
    min-width: 0;
    max-width: none;

    .chromas-scroll {
        max-height: 60vh;
        padding-right: 0;
    }

    .chromas-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 10px;
    }
}

.chroma-item {
    overflow: hidden;
    background: var(--item-info-bg, rgb(0 0 0 / 2%));
    border: 1px solid var(--item-info-border, rgb(0 0 0 / 8%));
    border-radius: 8px;
    cursor: pointer;
    transition: border-color 180ms ease, box-shadow 180ms ease;

    &:hover {
        border-color: var(--item-info-primary, #1677ff);
        box-shadow: 0 4px 12px rgb(0 0 0 / 10%);
    }

    &.current {
        background: rgb(212 175 55 / 6%);
        border: 2px solid #d4af37;
    }

    &.is-tencent {
        background: rgb(114 46 209 / 5%);
        border-color: #722ed1;

        &:hover {
            border-color: #9254de;
            box-shadow: 0 4px 12px rgb(114 46 209 / 16%);
        }
    }
}

.chroma-thumb {
    position: relative;
    width: 100%;
    aspect-ratio: 3 / 4;
    overflow: hidden;
    background: url('https://oss.breadj.com/lol/backgrounds/chroma_bg.png') center / cover no-repeat;

    &.is-plain-bg {
        background: var(--item-info-fill, rgb(0 0 0 / 4%));
    }

    .chroma-img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: contain;
        transition: transform 240ms ease;
    }

    .badge-img {
        position: absolute;
        bottom: 4px;
        left: 50%;
        width: 75%;
        height: auto;
        transform: translateX(-50%);
        pointer-events: none;
    }

    .current-indicator {
        position: absolute;
        top: 4px;
        left: 4px;
        padding: 1px 6px;
        color: #fff;
        font-weight: 500;
        font-size: 10px;
        line-height: 16px;
        background: #d4af37;
        border-radius: 3px;
    }
}

.chroma-item:hover .chroma-img {
    transform: scale(1.04);
}

.chroma-name {
    padding: 5px 6px;
    overflow: hidden;
    color: var(--item-info-text, rgb(0 0 0 / 85%));
    font-size: 11px;
    line-height: 16px;
    white-space: nowrap;
    text-align: center;
    text-overflow: ellipsis;
    background: var(--item-info-fill, rgb(0 0 0 / 2%));
}

.chroma-tooltip-content {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.chroma-tooltip-name {
    font-weight: 600;
    font-size: 12px;
}

.chroma-tooltip-desc {
    font-size: 12px;
    opacity: 0.9;
}

.info-section {
    .info-row {
        display: flex;
        align-items: center;
        padding: 10px 0;
        border-bottom: 1px solid var(--item-info-border, rgb(0 0 0 / 6%));

        &:last-child {
            border-bottom: none;
        }

        .info-label {
            flex: 0 0 80px;
            color: var(--item-info-text-secondary, rgb(0 0 0 / 45%));
            font-size: 13px;
        }

        .info-value {
            flex: 1;
            color: var(--item-info-text, rgb(0 0 0 / 85%));
            font-weight: 500;
            font-size: 14px;

            &.highlight {
                color: #d4af37;
                font-weight: 600;
                font-size: 16px;
            }
        }
    }
}
</style>
