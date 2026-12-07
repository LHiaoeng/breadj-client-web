<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { InfoCircleOutlined, MoreOutlined } from '@antdv-next/icons'
import type { PrestigeChroma } from '@/types/lol/prestige-chroma.d'
import {
    buildChromaMenuProps,
    formatReleaseDate,
    getCategoryTagColor,
    getChromaBigImageUrl
} from '../helpers'
import ItemDetailContent from './ItemDetailContent.vue'

interface Props {
    item: PrestigeChroma
    isMobile?: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
    // eslint-disable-next-line no-unused-vars
    (e: 'preview', url: string): void
    // eslint-disable-next-line no-unused-vars
    (e: 'filter-keyword', keyword: string): void
    // eslint-disable-next-line no-unused-vars
    (e: 'open-detail', item: PrestigeChroma): void
    // eslint-disable-next-line no-unused-vars
    (e: 'open-actions', item: PrestigeChroma): void
}>()

const detailPopoverOpen = ref(false)

watch(
    () => props.isMobile,
    () => {
        detailPopoverOpen.value = false
    }
)

const cardStyles = {
    body: {
        padding: 'var(--pch-card-body-padding, 10px 12px)'
    }
}

const detailPopoverStyles = {
    root: {
        maxWidth: 'calc(100vw - 24px)'
    }
}

const bigImageUrl = computed(() => getChromaBigImageUrl(props.item.instanceId))
const categoryTagColor = computed(() => getCategoryTagColor(props.item.cname))
const releaseDateFull = computed(() => formatReleaseDate(props.item))

const handleFilterKeyword = (keyword: string) => {
    if (!keyword) return
    detailPopoverOpen.value = false
    emit('filter-keyword', keyword)
}

const actionMenu = computed(() =>
    buildChromaMenuProps(props.item, {
        onPreview: (url) => emit('preview', url),
        onFilterKeyword: handleFilterKeyword
    })
)
</script>

<template>
    <a-card class="prestige-chroma-card" variant="outlined" hoverable :styles="cardStyles">
        <template #cover>
            <div
                class="image-container"
                :class="{ 'has-badge': Boolean(item.timgUrl) }"
                @click="emit('preview', bigImageUrl)"
            >
                <span v-if="item.isNew === 1" class="new-pill-badge">NEW</span>

                <img
                    v-lazy="bigImageUrl"
                    :alt="item.itemName"
                    decoding="async"
                    class="cover-image"
                />

                <img
                    v-if="item.timgUrl"
                    :src="item.timgUrl"
                    :alt="item.cname"
                    :title="item.cname"
                    loading="lazy"
                    decoding="async"
                    class="category-icon"
                />
            </div>
        </template>

        <div class="card-body">
            <!-- Row 1: 利落单行标题 -->
            <a-typography-text class="card-title" :ellipsis="{ tooltip: item.itemName }">
                {{ item.itemName }}
            </a-typography-text>

            <!-- Row 2: 分类标签 + 详情/更多功能区 -->
            <div class="card-footer">
                <div class="footer-left">
                    <a-tag
                        v-if="item.cname"
                        :color="categoryTagColor"
                        variant="filled"
                        class="category-tag"
                    >
                        {{ item.cname }}
                    </a-tag>
                </div>

                <div class="card-actions">
                    <!-- 详情按钮：移动端交由 Content 单例抽屉承载 / 桌面端悬停+点击浮层 -->
                    <a-button
                        v-if="isMobile"
                        type="text"
                        size="small"
                        class="card-action-btn"
                        title="臻彩详情与背景设定"
                        aria-label="臻彩详情与背景设定"
                        @click.stop="emit('open-detail', item)"
                    >
                        <template #icon>
                            <info-circle-outlined />
                        </template>
                    </a-button>

                    <a-popover
                        v-else
                        :open="detailPopoverOpen"
                        placement="topRight"
                        trigger="hover"
                        :arrow="{ pointAtCenter: true }"
                        :mouse-enter-delay="0.12"
                        :mouse-leave-delay="0.2"
                        :z-index="950"
                        :styles="detailPopoverStyles"
                        @open-change="(v: boolean) => (detailPopoverOpen = v)"
                    >
                        <template #title>
                            <a-typography-text strong>{{ item.itemName }}</a-typography-text>
                        </template>
                        <template #content>
                            <ItemDetailContent
                                :item="item"
                                :category-tag-color="categoryTagColor"
                                :release-date="releaseDateFull"
                                @filter-keyword="handleFilterKeyword"
                            />
                        </template>

                        <a-button
                            type="text"
                            size="small"
                            class="card-action-btn"
                            title="臻彩详情与背景设定"
                            aria-label="臻彩详情与背景设定"
                            @click.stop="detailPopoverOpen = true"
                        >
                            <template #icon>
                                <info-circle-outlined />
                            </template>
                        </a-button>
                    </a-popover>

                    <!-- 更多快捷操作：移动端交由 Content 单例抽屉承载 / 桌面端右对齐 Dropdown -->
                    <a-button
                        v-if="isMobile"
                        type="text"
                        size="small"
                        class="card-action-btn"
                        title="更多操作"
                        aria-label="更多操作"
                        @click.stop="emit('open-actions', item)"
                    >
                        <template #icon>
                            <more-outlined />
                        </template>
                    </a-button>

                    <a-dropdown
                        v-else
                        placement="bottomRight"
                        :arrow="{ pointAtCenter: true }"
                        :trigger="['hover', 'click']"
                        :menu="actionMenu"
                    >
                        <a-button
                            type="text"
                            size="small"
                            class="card-action-btn"
                            title="更多操作"
                            aria-label="更多操作"
                            @click.stop
                        >
                            <template #icon>
                                <more-outlined />
                            </template>
                        </a-button>
                    </a-dropdown>
                </div>
            </div>
        </div>
    </a-card>
</template>

<style scoped lang="scss">
.card-action-btn {
    width: 24px;
    height: 24px;
    padding: 0;
    color: var(--pch-text-tertiary);
    transition: color 150ms ease, background-color 150ms ease;

    &:hover {
        color: var(--pch-text);
    }
}

.prestige-chroma-card {
    overflow: hidden;
    border-radius: var(--pch-radius-lg);
    transition: box-shadow 200ms ease, border-color 200ms ease;

    &:hover {
        box-shadow: var(--pch-card-hover-shadow);

        .card-action-btn {
            color: var(--pch-text-secondary);

            &:hover {
                color: var(--pch-text);
            }
        }
    }

    :deep(.ant-card-cover) {
        position: relative;
        overflow: hidden;
    }
}

.cover-image {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 20%;
    transition: transform 280ms ease;
}

.image-container {
    position: relative;
    width: 100%;
    aspect-ratio: 16 / 9;
    overflow: hidden;
    background: var(--pch-fill-alter);
    cursor: zoom-in;

    &.has-badge::after {
        position: absolute;
        right: 0;
        bottom: 0;
        left: 0;
        z-index: 1;
        height: 44%;
        background: linear-gradient(to top, rgb(10 14 24 / 62%) 0%, transparent 100%);
        content: '';
        pointer-events: none;
    }

    &:hover .cover-image {
        transform: scale(1.04);
    }
}

.category-icon {
    position: absolute;
    bottom: 5px;
    left: 50%;
    z-index: 2;
    width: 46%;
    max-width: 112px;
    height: auto;
    object-fit: contain;
    transform: translateX(-50%);
    filter: drop-shadow(0 2px 6px rgb(0 0 0 / 55%));
    pointer-events: none;
}

.new-pill-badge {
    position: absolute;
    top: 8px;
    left: 8px;
    z-index: 2;
    padding: 1px 8px;
    color: #fff;
    font-weight: 700;
    font-size: 10px;
    line-height: 17px;
    letter-spacing: 0.6px;
    text-transform: uppercase;
    background: linear-gradient(135deg, var(--pch-primary, #1677ff), #722ed1);
    border: 1px solid rgb(255 255 255 / 32%);
    border-radius: 999px;
    backdrop-filter: blur(6px);
    pointer-events: none;
}

.card-body {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.card-title {
    display: block;
    color: var(--pch-text);
    font-weight: 600;
    font-size: 14px;
    line-height: 21px;
}

.card-footer {
    display: flex;
    gap: 6px;
    align-items: center;
    justify-content: space-between;
}

.footer-left {
    display: flex;
    flex: 1;
    align-items: center;
    min-width: 0;
}

.category-tag {
    max-width: 100%;
    margin: 0;
    padding: 0 7px;
    overflow: hidden;
    font-weight: 500;
    font-size: 11px;
    line-height: 20px;
    white-space: nowrap;
    text-overflow: ellipsis;
    border-radius: 6px;
}

.card-actions {
    display: inline-flex;
    flex-shrink: 0;
    gap: 2px;
    align-items: center;
}

@media (max-width: 767px) {
    .new-pill-badge {
        top: 6px;
        left: 6px;
        padding: 0 6px;
        font-size: 9px;
        line-height: 16px;
    }

    .card-body {
        gap: 6px;
    }

    .card-title {
        font-size: 13px;
        line-height: 19px;
    }

    .category-tag {
        padding: 0 5px;
        font-size: 10px;
        line-height: 18px;
    }

    .card-action-btn {
        width: 24px;
        height: 24px;
    }
}
</style>
