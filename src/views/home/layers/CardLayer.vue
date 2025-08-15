<script setup lang="ts">
import NewsCard from '@/views/home/component/NewsCard.vue'
import { CustomShortcut } from '@/components/CustomShortcut'
</script>

<template>
    <div class="cardLayer">
        <a-flex class="cardLayer-container" gap="large" vertical>
            <NewsCard />
            <CustomShortcut />
        </a-flex>
    </div>
</template>

<style scoped lang="scss">
.cardLayer {
    position: absolute;
    top: calc(20% + var(--controlHeightLG) * 1px + var(--marginLG) * 1px);

    z-index: $cardLayer-zIndex;
    left: 0;
    right: 0;
    opacity: var(--bgOpacity);
    display: flex;
    justify-content: center;

    .cardLayer-container {
        width: var(--mainContentWidth);
    }
}
</style>
