<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useBreakpoint } from 'antdv-next'
import type { SizeType } from 'antdv-next'
import { DownOutlined, UpOutlined } from '@antdv-next/icons'
import Website from '@/views/home/component/Website.vue'
import Footer from '@/views/home/component/Footer.vue'
import FloatButtonGroup from '@/views/home/component/FloatButtonGroup.vue'
import { useBackgroundStore } from '@/store/modules/BackgroundStore'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'

const backgroundStore = useBackgroundStore()
const mainLayoutStore = useMainLayoutStore()

const screens = useBreakpoint()
const isMobile = computed(() => !screens.value.md)
const toggleBtnSize = computed<SizeType>(() => (isMobile.value ? 'small' : 'middle'))

const scrollElement = ref<HTMLElement | null>(null)

const PREVIEW_SCROLL_DISTANCE = 220

const handleScroll = (event: Event) => {
    const target = event.target as HTMLElement | null
    if (!target) return

    const { scrollTop } = target
    mainLayoutStore.setScrollPosition(scrollTop)

    const clampedScroll = Math.min(Math.max(scrollTop, 0), 200)
    const backgroundMaskOpacity = 1 - (clampedScroll / 200) * 0.3
    backgroundStore.setBackgroundMaskOpacity(backgroundMaskOpacity)
}

const isContentRevealed = computed(() => mainLayoutStore.scrollPosition > 10)

const toggleScrollPreview = () => {
    if (!scrollElement.value) return

    if (isContentRevealed.value) {
        scrollElement.value.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
        scrollElement.value.scrollTo({
            top: PREVIEW_SCROLL_DISTANCE,
            behavior: 'smooth'
        })
    }
}

const getBackTopTarget = () => scrollElement.value || window

onMounted(() => {
    scrollElement.value?.focus()
})
</script>

<template>
    <div class="content">
        <div ref="scrollElement" class="scrollCont" tabindex="-1" @scroll="handleScroll">
            <div class="vs_cont">
                <div class="mc_caro">
                    <div class="scrollToggleWrap">
                        <a-button
                            type="text"
                            :size="toggleBtnSize"
                            class="scrollToggleBtn"
                            :title="isContentRevealed ? '收起内容' : '查看更多内容'"
                            :aria-label="isContentRevealed ? '收起内容' : '查看更多内容'"
                            @click="toggleScrollPreview"
                        >
                            <UpOutlined v-if="isContentRevealed" />
                            <DownOutlined v-else />
                        </a-button>
                    </div>
                    <div class="musCard">
                        <FloatButtonGroup class="floatButtonGroup" />
                    </div>
                </div>
                <div class="vs">
                    <Website />
                </div>
                <Footer />
            </div>
        </div>
        <a-float-back-top :visibility-height="200" :target="getBackTopTarget" />
    </div>
</template>

<style scoped lang="scss">
.content {
    position: absolute;
    top: 120px;
    bottom: 0;
    z-index: $mainContent-zIndex;
    display: block;
    width: 100%;
    overflow: hidden;

    .scrollCont {
        --scroll-fade-stop-1: 16px;
        --scroll-fade-stop-2: 34px;
        --scroll-fade-size: 48px;

        position: absolute;
        bottom: 0;
        width: 100%;
        height: 100%;
        overflow-x: hidden;
        overflow-y: scroll;
        outline: none;
        opacity: var(--bgOpacity);
        mask-image: linear-gradient(
            to bottom,
            transparent 0,
            rgb(0 0 0 / 35%) var(--scroll-fade-stop-1),
            rgb(0 0 0 / 82%) var(--scroll-fade-stop-2),
            #000 var(--scroll-fade-size),
            #000 100%
        );
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
        -ms-overflow-style: none;

        .vs_cont {
            position: relative;
            top: calc(100% - (var(--controlHeight, 32) * 1px) - (var(--margin, 16) * 1px));
            width: var(--mainContentWidth);
            margin: auto;
            padding-bottom: env(safe-area-inset-bottom, 0);

            .mc_caro {
                position: relative;
                bottom: 0;
                display: flex;
                gap: 8px;
                align-items: center;
                justify-content: space-between;
                margin: auto;

                .scrollToggleWrap {
                    flex-shrink: 0;
                    margin-bottom: calc(var(--margin, 16) * 1px);
                    background: var(--colorBgContainer);
                    border: 1px solid var(--colorBorderSecondary);
                    border-radius: calc(var(--borderRadiusLG, 8) * 1px);
                    backdrop-filter: blur(12px) saturate(140%);
                    user-select: none;

                    .scrollToggleBtn {
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }
                }

                .musCard {
                    position: relative;
                    display: flex;
                    justify-content: flex-end;
                    min-width: 0;
                    max-width: calc(100% - 44px);
                    margin-bottom: calc(var(--margin, 16) * 1px);
                    text-align: left;
                    user-select: none;
                }
            }

            .vs {
                width: 100%;
            }
        }
    }

    .scrollCont::-webkit-scrollbar {
        display: none;
    }
}

@media (max-width: 767px) {
    .content {
        top: 102px;

        .scrollCont {
            --scroll-fade-stop-1: 10px;
            --scroll-fade-stop-2: 22px;
            --scroll-fade-size: 32px;

            .vs_cont {
                top: calc(
                    100% - (var(--controlHeight, 32) * 1px) - 12px -
                        env(safe-area-inset-bottom, 0px)
                );

                .mc_caro {
                    .scrollToggleWrap,
                    .musCard {
                        margin-bottom: 12px;
                    }
                }
            }
        }
    }
}
</style>
