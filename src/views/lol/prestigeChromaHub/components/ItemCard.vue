<script setup lang="ts">
import { ref, computed } from 'vue'
import { PrestigeChroma } from '@/types/lol/prestige-chroma.d'
import usePrestigeChromaHubStore from '@/store/modules/PrestigeChromaHubStore'
import { PictureOutlined } from '@ant-design/icons-vue'

interface Props {
    item: PrestigeChroma
}

const props = defineProps<Props>()
const prestigeChromaStore = usePrestigeChromaHubStore()

const visible = ref(false)

const showImagePreview = () => {
    visible.value = true
}

const handlePreviewChange = (vis: boolean) => {
    visible.value = vis
}

const getBigImageUrl = computed(() => {
    return `https://game.gtimg.cn/images/lol/act/a20230715chromahub/skin/site3-${props.item.instanceId}.jpg`
})

const setBackground = () => {
    prestigeChromaStore.setBackgroundUrl(getBigImageUrl.value)
}
</script>

<template>
    <a-card hoverable class="prestige-chroma-card">
        <template #cover>
            <div class="image-container">
                <div
                    v-if="item.isNew === 1"
                    class="new-chroma-badge"
                    aria-label="new"
                >
                    <span>new</span>
                </div>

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
                    :content="item.itemName"
                />
            </template>
        </a-card-meta>
        <!--        <template #actions>-->
        <!--            <a-tooltip title="设为背景图片">-->
        <!--                <picture-outlined @click="setBackground" />-->
        <!--            </a-tooltip>-->
        <!--        </template>-->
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

    :deep(.ant-card-actions) {
        background: transparent;
    }
}

.image-container {
    position: relative;
    width: 100%;
    overflow: hidden;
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

.new-chroma-badge {
    position: absolute;
    top: 6px;
    left: -40px;
    z-index: 2;
    width: 108px;
    height: 21px;
    overflow: visible;
    pointer-events: none;
    background:
        linear-gradient(
            90deg,
            color-mix(in srgb, var(--primaryColor, #1890ff) 82%, #000000) 0%,
            var(--primaryColor, #1890ff) 52%,
            color-mix(in srgb, var(--primaryColor, #1890ff) 88%, #ffffff) 100%
        );
    border-radius: 0 0 7px 7px;
    box-shadow: 0 1px 3px rgb(0 0 0 / 22%);
    transform: rotate(-45deg);
}

.new-chroma-badge span {
    display: block;
    color: #fff;
    font-size: 11px;
    font-weight: 800;
    line-height: 21px;
    font-family: 'Microsoft YaHei', sans-serif;
    letter-spacing: 0;
    text-align: center;
    text-shadow:
        0 1px 1px rgb(0 0 0 / 90%),
        0 0 3px rgb(0 0 0 / 72%),
        0 0 2px rgb(255 255 255 / 42%);
    text-transform: uppercase;
    animation: new-text-breath 2.2s ease-in-out infinite;
    -webkit-text-stroke: 0.35px rgb(255 255 255 / 48%);
}

@keyframes new-text-breath {
    0%,
    100% {
        text-shadow:
            0 1px 1px rgb(0 0 0 / 90%),
            0 0 3px rgb(0 0 0 / 72%),
            0 0 2px rgb(255 255 255 / 42%);
        -webkit-text-stroke-color: rgb(255 255 255 / 42%);
    }

    50% {
        text-shadow:
            0 1px 1px rgb(0 0 0 / 90%),
            0 0 3px rgb(0 0 0 / 76%),
            0 0 7px rgb(255 255 255 / 82%);
        -webkit-text-stroke-color: rgb(255 255 255 / 82%);
    }
}
</style>
