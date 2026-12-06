<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useBreakpoint } from 'antdv-next'
import NewsCard from '@/views/home/component/NewsCard.vue'
import { CustomShortcut } from '@/components/CustomShortcut'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'

const mainLayoutStore = useMainLayoutStore()
const { scrollPosition } = storeToRefs(mainLayoutStore)
const screens = useBreakpoint()

const isMobile = computed(() => !screens.value.md)
const isHidden = computed(() => scrollPosition.value > (isMobile.value ? 24 : 8))
const cardGap = computed(() => (isMobile.value ? 12 : 20))
</script>

<template>
    <div class="cardLayer" :class="{ 'is-hidden': isHidden }">
        <a-flex class="cardLayer-container" :gap="cardGap" vertical>
            <NewsCard />
            <CustomShortcut class="cardLayer-shortcut" />
        </a-flex>
    </div>
</template>

<style scoped lang="scss">
$top: calc(clamp(72px, 18dvh, 180px) + var(--controlHeightLG, 40) * 1px + 20px);
$bottomHeight: calc(var(--controlHeight, 32) * 1px + var(--marginLG, 24) * 2px);
$cardLayerHeight: calc(100dvh - $top - $bottomHeight);

.cardLayer {
    position: absolute;
    top: $top;
    right: 0;
    left: 0;
    z-index: $cardLayer-zIndex;
    display: flex;
    justify-content: center;
    height: $cardLayerHeight;
    opacity: var(--bgOpacity);
    transition: opacity 0.22s ease, transform 0.22s ease;
    pointer-events: none;

    &.is-hidden {
        transform: translateY(-12px);
        opacity: 0;

        .cardLayer-container {
            pointer-events: none;
        }
    }

    .cardLayer-container {
        width: var(--mainContentWidth);
        pointer-events: auto;

        .cardLayer-shortcut {
            max-height: calc($cardLayerHeight - 210px);
            overflow: hidden;
        }
    }
}

@media (max-width: 767px) {
    $mobileTop: calc(64px + var(--controlHeightLG, 40) * 1px + 14px);
    $mobileBottom: calc(var(--controlHeight, 32) * 1px + 28px + env(safe-area-inset-bottom, 0px));
    $mobileHeight: calc(100dvh - $mobileTop - $mobileBottom);

    .cardLayer {
        top: $mobileTop;
        height: $mobileHeight;

        .cardLayer-container {
            .cardLayer-shortcut {
                max-height: calc($mobileHeight - 196px);
            }
        }
    }
}
</style>
