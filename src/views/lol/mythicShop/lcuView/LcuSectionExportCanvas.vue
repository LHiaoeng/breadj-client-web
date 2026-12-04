<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { LCU_ASSETS } from '../constants'
import LcuMythicShopCard from './LcuMythicShopCard.vue'
import { toCorsSafeImageUrl } from './useSectionScreenshot'
import type { ExportSectionPayload } from './useSectionScreenshot'

interface Props {
    section: ExportSectionPayload | null
    updateTime: string
    simulatedBalance: number | null
    timeTick: number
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
                    <h2 class="lcu-export-title">{{ section.label }}</h2>
                    <div v-if="section.timerText" class="lcu-export-timer">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="1.8"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        >
                            <circle cx="12" cy="12" r="9.5" />
                            <polyline points="12 6.5 12 12 15.5 14.2" />
                        </svg>
                        <span>该分区将在{{ section.timerText }}内刷新</span>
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

                <div class="lcu-export-footer">
                    <span>英雄联盟神话商城 · {{ section.label }}</span>
                    <span>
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
    --font-display: 'LoL Display', 'LoL Display CN', 'Microsoft YaHei', 'Times New Roman', serif;
    --font-body: 'LoL Body', 'LoL Body CN', 'Microsoft YaHei', arial, sans-serif;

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
    margin: 0;
    color: #ccc4b3;
    font-weight: 700;
    font-size: 18px;
    font-family: var(--font-display);
    line-height: 22px;
    letter-spacing: 0.05em;
}

.lcu-export-timer {
    display: inline-flex;
    gap: 8px;
    align-items: center;
    margin: -2px 0 0 1px;
    padding: 6px 15px;
    color: #a09b8c;
    font-weight: 400;
    font-size: 14px;
    font-family: var(--font-body);
    line-height: 14px;
    letter-spacing: 0.025em;

    svg {
        flex-shrink: 0;
        width: 13px;
        height: 13px;
        margin: 2px 0 2px -2px;
        color: #cdbe91;
    }
}

.lcu-export-grid {
    display: grid;
    grid-template-columns: repeat(4, 188px);
    gap: 16px;
}

.lcu-export-footer {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 16px;
    padding-top: 10px;
    color: rgb(160 155 140 / 78%);
    font-size: 12px;
    border-top: 1px solid rgb(200 170 110 / 16%);
}
</style>
