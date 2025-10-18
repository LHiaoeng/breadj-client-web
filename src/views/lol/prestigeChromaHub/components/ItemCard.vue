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

const previewImageUrl = computed(() => {
    return `https://game.gtimg.cn/images/lol/act/a20230715chromahub/skin/site3-${props.item.instanceId}.jpg`
})
</script>

<template>
    <a-card hoverable class="prestige-chroma-card">
        <template #cover>
            <div class="image-container">
                <img
                    v-lazy="previewImageUrl"
                    :alt="item.itemName"
                    class="cover-image"
                    @click="showImagePreview"
                    @error="(e) => (e.target as HTMLImageElement).src = `https://game.gtimg.cn/images/lol/act/img/skinloading/${item.instanceId}.jpg`"
                />

                <img
                    v-if="item.timgUrl"
                    :src="item.timgUrl"
                    :alt="item.cname"
                    :title="item.cname"
                    class="category-icon"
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
        <a-image
            :style="{ display: 'none' }"
            :src="previewImageUrl"
            :preview="{
                visible: visible,
                onVisibleChange: handlePreviewChange
            }"
        />
    </a-card>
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
    width: 100%;
    height: auto;
    display: block;
    cursor: pointer;
}

.category-icon {
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 60%; /* 占据卡片宽度的30% */
    height: auto; /* 高度自适应 */
    object-fit: contain;
    max-width: 100px; /* 最大宽度限制为100px */
    cursor: pointer;
}
</style>