<script setup lang="ts">
interface Props {
    loading?: boolean
}

withDefaults(defineProps<Props>(), {
    loading: true
})
</script>

<template>
    <a-card hoverable class="prestige-chroma-card">
        <template #cover>
            <a-skeleton-image />
        </template>
        <a-card-meta>
            <template #title>
                <a-skeleton :paragraph="{ rows: 2 }" :title="false" active style="margin: 0" />
            </template>
        </a-card-meta>
    </a-card>
</template>

<style scoped lang="scss">
.prestige-chroma-card {
    :deep(.ant-card-cover) {
        position: relative;
        overflow: hidden;
    }

    :deep(.ant-skeleton-element) {
        width: 100%;
    }

    :deep(.ant-skeleton-image) {
        aspect-ratio: 16 / 9;
        height: auto;
        width: 100%;
    }

    :deep(.ant-skeleton-node) {
        position: absolute;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 60%;
        height: auto;
        max-width: 100px;
    }
}
</style>
