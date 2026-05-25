<script setup lang="ts">
import NewsCard from '@/views/home/component/NewsCard.vue'
import { CustomShortcut } from '@/components/CustomShortcut'
import { storeToRefs } from 'pinia'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'

const mainLayoutStore = useMainLayoutStore()

const { scrollPosition } = storeToRefs(mainLayoutStore)
</script>

<template>
    <div class="cardLayer" v-if="scrollPosition === 0">
        <a-flex class="cardLayer-container" gap="large" vertical>
            <NewsCard />
            <CustomShortcut class="cardLayer-shortcut" />
        </a-flex>
    </div>
</template>

<style scoped lang="scss">
$top: calc(20% + var(--controlHeightLG) * 1px + var(--marginLG) * 1px);
$bottomHeight: calc(var(--controlHeight) * 1px + var(--marginLG) * 2px);
$cardLayerHeight: calc((100vh - $top - $bottomHeight));

.cardLayer {
    position: absolute;
    top: $top;
    height: $cardLayerHeight;

    z-index: $cardLayer-zIndex;
    left: 0;
    right: 0;
    opacity: var(--bgOpacity);
    display: flex;
    justify-content: center;
    pointer-events: none;

    .cardLayer-container {
        pointer-events: auto;
        width: var(--mainContentWidth);

        .cardLayer-shortcut {
            max-height: calc($cardLayerHeight - $bottomHeight - 200px);
            overflow: hidden;
        }
    }
}
</style>
