<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { LCU_ASSETS } from '../constants'
import LcuMythicShopCard from './LcuMythicShopCard.vue'
import { MINIPROGRAM_QR_DATA_URI } from './miniprogramQr'
import { toCorsSafeImageUrl } from './useSectionScreenshot'
import type { ExportSectionPayload } from './useSectionScreenshot'

interface Props {
    section: ExportSectionPayload | null
    updateTime: string
    simulatedBalance: number | null
    timeTick: number
    includeMiniProgramQr: boolean
}

const props = defineProps<Props>()

const emit = defineEmits(['ready-el'])

const canvasRef = ref<HTMLElement | null>(null)

watch(
    () => [props.section, canvasRef.value],
    () => {
        emit('ready-el', canvasRef.value)
    },
    { flush: 'post', immediate: true }
)

onBeforeUnmount(() => {
    emit('ready-el', null)
})
</script>

<template>
    <div v-if="section" class="lcu-export-offscreen" aria-hidden="true">
        <div ref="canvasRef" class="lcu-export-stage">
            <img
                class="lcu-export-bg-img"
                :src="toCorsSafeImageUrl(LCU_ASSETS.backgroundUrl)"
                alt=""
                crossorigin="anonymous"
                referrerpolicy="no-referrer"
            />
            <div class="lcu-export-vignette" />

            <div class="lcu-export-inner">
                <div class="lcu-export-header">
                    <h2 class="lcu-export-title" data-export-auto-size>{{ section.label }}</h2>
                    <div v-if="section.timerText" class="lcu-export-timer" data-export-auto-size>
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
                        <span data-export-auto-size>该分区将在{{ section.timerText }}内刷新</span>
                    </div>
                </div>

                <div
                    class="lcu-export-grid"
                    :class="section.key === 'featured' ? 'is-featured' : 'is-rotation'"
                >
                    <LcuMythicShopCard
                        v-for="(displayItem, idx) in section.items"
                        :key="displayItem.item.instanceId || `exp-${idx}`"
                        :display-item="displayItem"
                        :simulated-balance="simulatedBalance"
                        :time-tick="timeTick"
                        eager
                        use-cors-proxy
                    />
                </div>

                <!-- 海克斯分栏底栏：左侧页面信息 + 右侧「轮换先知」小程序码聚合块 -->
                <div v-if="includeMiniProgramQr" class="lcu-export-brand-card">
                    <span class="brand-card-corner is-tl" aria-hidden="true" />
                    <span class="brand-card-corner is-tr" aria-hidden="true" />
                    <span class="brand-card-corner is-bl" aria-hidden="true" />
                    <span class="brand-card-corner is-br" aria-hidden="true" />

                    <div class="brand-card-info">
                        <div class="brand-card-heading">
                            <span class="brand-card-emblem" aria-hidden="true" />
                            <span class="brand-card-title" data-export-auto-size>
                                英雄联盟神话商城
                            </span>
                            <span class="brand-card-section-badge" data-export-auto-size>
                                {{ section.label }}
                            </span>
                        </div>
                        <div class="brand-card-meta">
                            <span class="brand-card-domain" data-export-auto-size>
                                breadj.com/lol/mythic-shop
                            </span>
                            <template v-if="updateTime">
                                <span class="brand-card-dot" aria-hidden="true">·</span>
                                <span data-export-auto-size>更新于 {{ updateTime }}</span>
                            </template>
                        </div>
                    </div>

                    <div class="brand-card-mini">
                        <div class="brand-card-divider" aria-hidden="true" />

                        <div class="brand-card-qr-ring">
                            <img
                                class="brand-card-qr-img"
                                :src="MINIPROGRAM_QR_DATA_URI"
                                alt="轮换先知微信小程序码"
                                width="56"
                                height="56"
                            />
                        </div>

                        <div class="brand-card-mini-text">
                            <div class="brand-card-mini-title-row">
                                <span class="brand-card-mini-name" data-export-auto-size>
                                    轮换先知
                                </span>
                                <span class="brand-card-tag" data-export-auto-size>
                                    微信小程序
                                </span>
                            </div>
                            <div class="brand-card-guide" data-export-auto-size>
                                微信扫码 · 实时查轮换与历史记录
                            </div>
                        </div>
                    </div>
                </div>

                <!-- 关闭小程序码时回退极简单行水印 -->
                <div v-else class="lcu-export-footer">
                    <span data-export-auto-size>英雄联盟神话商城 · {{ section.label }}</span>
                    <span data-export-auto-size>
                        breadj.com/lol/mythic-shop
                        <template v-if="updateTime"> · 更新于 {{ updateTime }}</template>
                    </span>
                </div>
            </div>
        </div>
    </div>
</template>

<style lang="scss" scoped>
.lcu-export-offscreen {
    position: fixed;
    top: 0;
    left: -99999px;
    z-index: -1;
    pointer-events: none;
}

.lcu-export-stage {
    --font-display: 'LoL Display', 'LoL Display CN', 'PingFang SC', 'Microsoft YaHei',
        'Times New Roman', serif;
    --font-body: 'LoL Body', 'LoL Body CN', 'PingFang SC', 'Microsoft YaHei', arial, sans-serif;

    position: relative;
    box-sizing: border-box;
    width: 856px;
    padding: 24px 28px 20px;
    overflow: hidden;
    color: #f0e6d2;
    font-family: var(--font-body);
    background-color: #010a13;
}

.lcu-export-bg-img {
    position: absolute;
    inset: 0;
    z-index: 0;
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center top;
    pointer-events: none;
}

.lcu-export-vignette {
    position: absolute;
    inset: 0;
    z-index: 1;
    background: linear-gradient(
        180deg,
        rgb(1 10 19 / 12%) 0%,
        rgb(1 10 19 / 28%) 55%,
        rgb(1 10 19 / 72%) 100%
    );
    pointer-events: none;
}

.lcu-export-inner {
    position: relative;
    z-index: 2;
}

.lcu-export-header {
    display: flex;
    align-items: flex-start;
    margin: 0 0 15px;
}

.lcu-export-title {
    flex-shrink: 0;
    margin: 0;
    color: #ccc4b3;
    font-weight: 700;
    font-size: 18px;
    font-family: var(--font-display);
    line-height: 22px;
    letter-spacing: 0.05em;
    white-space: nowrap;
}

.lcu-export-timer {
    display: inline-flex;
    flex-shrink: 0;
    gap: 6px;
    align-items: center;
    margin: 0 0 0 1px;
    padding: 6px 10px 6px 11px;
    color: #a09b8c;
    font-weight: 400;
    font-size: 12px;
    font-family: var(--font-body);
    line-height: 16px;
    letter-spacing: 0.025em;
    white-space: nowrap;

    svg {
        flex-shrink: 0;
        width: 13px;
        height: 13px;
        margin: 0 2px 0 -2px;
        color: #cdbe91;
    }
}

.lcu-export-grid {
    display: grid;
    grid-template-columns: repeat(4, 188px);
    gap: 16px;
}

.lcu-export-brand-card {
    position: relative;
    display: flex;
    gap: 20px;
    align-items: center;
    justify-content: space-between;
    margin-top: 18px;
    padding: 10px 18px;
    background: linear-gradient(
        90deg,
        rgb(1 10 19 / 88%) 0%,
        rgb(8 19 32 / 82%) 52%,
        rgb(1 10 19 / 90%) 100%
    );
    border: 1px solid rgb(200 170 110 / 26%);
    box-shadow: inset 0 1px 0 rgb(240 230 210 / 6%), 0 8px 24px rgb(0 0 0 / 36%);

    &::before {
        position: absolute;
        top: -1px;
        right: 42px;
        left: 42px;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgb(200 170 110 / 68%) 50%, transparent);
        content: '';
    }

    &::after {
        position: absolute;
        right: 42px;
        bottom: -1px;
        left: 42px;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgb(200 170 110 / 32%) 50%, transparent);
        content: '';
    }
}

.brand-card-corner {
    position: absolute;
    width: 6px;
    height: 6px;
    border-color: #c8aa6e;
    border-style: solid;
    pointer-events: none;

    &.is-tl {
        top: -1px;
        left: -1px;
        border-width: 1px 0 0 1px;
    }

    &.is-tr {
        top: -1px;
        right: -1px;
        border-width: 1px 1px 0 0;
    }

    &.is-bl {
        bottom: -1px;
        left: -1px;
        border-width: 0 0 1px 1px;
    }

    &.is-br {
        right: -1px;
        bottom: -1px;
        border-width: 0 1px 1px 0;
    }
}

.brand-card-info {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 5px;
    min-width: 0;
}

.brand-card-heading {
    display: flex;
    gap: 8px;
    align-items: center;
    min-width: 0;
}

.brand-card-emblem {
    flex-shrink: 0;
    width: 6px;
    height: 6px;
    background: linear-gradient(135deg, #f0e6d2, #c89b3c);
    box-shadow: 0 0 8px rgb(200 155 60 / 45%);
    transform: rotate(45deg);
}

.brand-card-title {
    flex-shrink: 0;
    color: #f0e6d2;
    font-weight: 700;
    font-size: 14px;
    font-family: var(--font-display);
    line-height: 20px;
    letter-spacing: 0.05em;
    white-space: nowrap;
}

.brand-card-section-badge {
    flex-shrink: 0;
    padding: 0 7px;
    color: #cdbe91;
    font-weight: 600;
    font-size: 11px;
    font-family: var(--font-display);
    line-height: 18px;
    letter-spacing: 0.04em;
    white-space: nowrap;
    background: rgb(200 155 60 / 12%);
    border: 1px solid rgb(200 170 110 / 34%);
    border-radius: 2px;
}

.brand-card-meta {
    display: flex;
    gap: 6px;
    align-items: center;
    padding-left: 14px;
    color: #a09b8c;
    font-weight: 400;
    font-size: 11px;
    font-family: var(--font-body);
    line-height: 16px;
    letter-spacing: 0.02em;
    white-space: nowrap;
}

.brand-card-domain {
    color: #c3bead;
}

.brand-card-dot {
    color: rgb(200 170 110 / 45%);
}

.brand-card-divider {
    flex-shrink: 0;
    width: 1px;
    height: 44px;
    background: linear-gradient(180deg, transparent, rgb(200 170 110 / 42%) 50%, transparent);
}

.brand-card-mini {
    display: flex;
    flex-shrink: 0;
    gap: 14px;
    align-items: center;
}

.brand-card-qr-ring {
    flex-shrink: 0;
    box-sizing: border-box;
    width: 62px;
    height: 62px;
    padding: 3px;
    background: #fff;
    border-radius: 50%;
    box-shadow: 0 0 0 1.5px #c8aa6e, 0 0 12px rgb(200 155 60 / 28%);
}

.brand-card-qr-img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 50%;
}

.brand-card-mini-text {
    display: flex;
    flex-direction: column;
    gap: 4px;
    align-items: flex-start;
    text-align: left;
}

.brand-card-mini-title-row {
    display: flex;
    gap: 7px;
    align-items: center;
}

.brand-card-mini-name {
    flex-shrink: 0;
    color: #f0e6d2;
    font-weight: 700;
    font-size: 14px;
    font-family: var(--font-display);
    line-height: 20px;
    letter-spacing: 0.06em;
    white-space: nowrap;
}

.brand-card-tag {
    flex-shrink: 0;
    padding: 0 6px;
    color: #c8aa6e;
    font-weight: 600;
    font-size: 11px;
    line-height: 17px;
    letter-spacing: 0.04em;
    white-space: nowrap;
    background: rgb(200 155 60 / 14%);
    border: 1px solid rgb(200 170 110 / 42%);
    border-radius: 2px;
}

.brand-card-guide {
    flex-shrink: 0;
    color: #cdbe91;
    font-weight: 400;
    font-size: 12px;
    font-family: var(--font-body);
    line-height: 16px;
    letter-spacing: 0.025em;
    white-space: nowrap;
}

.lcu-export-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 16px;
    padding-top: 10px;
    color: rgb(160 155 140 / 78%);
    font-size: 12px;
    white-space: nowrap;
    border-top: 1px solid rgb(200 170 110 / 16%);
}
</style>
