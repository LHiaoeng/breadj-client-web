<script setup lang="ts">
import { ref, computed } from 'vue'
import { PrestigeChroma } from '@/types/lol/prestige-chroma.d'

interface Props {
    item: PrestigeChroma
}

const props = defineProps<Props>()

const visible = ref(false)

const showImagePreview = () => {
    visible.value = true
}

const handlePreviewChange = (vis: boolean) => {
    visible.value = vis
}

const getSmallImageUrl = computed(() => {
    return `https://game.gtimg.cn/images/lol/act/a20230715chromahub/skin/site4-${props.item.instanceId}.jpg`
})

// 中等图
const getMediumImageUrl = computed(() => {
    return `https://game.gtimg.cn/images/lol/act/a20230715chromahub/skin/site5-${props.item.instanceId}.jpg`
})

const getBigImageUrl = computed(() => {
    return `https://game.gtimg.cn/images/lol/act/a20230715chromahub/skin/site3-${props.item.instanceId}.jpg`
})
</script>

<template>
    <a-card hoverable class="prestige-chroma-card">
        <template #cover>
            <div class="image-container">
                <img
                    v-lazy="getBigImageUrl"
                    :alt="item.itemName"
                    class="cover-image"
                    @click="showImagePreview"
                />

                <img
                    v-if="item.timgUrl"
                    :src="item.timgUrl"
                    :alt="item.cname"
                    :title="item.cname"
                    class="category-icon"
                    @click="showImagePreview"
                />
            </div>
        </template>
        <a-card-meta>
            <template #title>
                <a-typography-paragraph
                    style="min-height: 44px; margin: 0"
                    :ellipsis="{
                        rows: 2
                    }"
                    >{{ item.itemName }}</a-typography-paragraph
                ></template
            ></a-card-meta
        >
    </a-card>
    <a-image
        :style="{ display: 'none' }"
        :src="getBigImageUrl"
        :preview="{
            visible: visible,
            onVisibleChange: handlePreviewChange
        }"
    />
</template>

<style scoped lang="scss">
.prestige-chroma-card {
    :deep(.ant-card-cover) {
        position: relative;
        overflow: hidden;
    }
}

.image-container {
    position: relative;
    width: 100%;
}

.cover-image {
    aspect-ratio: 16 / 9;
    height: auto;
    width: 100%;
    display: block;
    object-fit: cover;
    cursor: pointer;
}

.category-icon {
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 50%; /* 占据卡片宽度的30% */
    height: auto; /* 高度自适应 */
    object-fit: contain;
    cursor: pointer;
}
</style>
