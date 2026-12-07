<script setup lang="ts">
import { computed, h, reactive, ref, watch } from 'vue'
import {
    CheckOutlined,
    ExpandOutlined,
    EyeOutlined,
    FilterOutlined,
    InfoCircleOutlined,
    ReloadOutlined,
    SearchOutlined,
    VideoCameraOutlined
} from '@antdv-next/icons'
import { Empty, useBreakpoint } from 'antdv-next'
import type { SelectProps } from 'antdv-next'
import { useBackgroundStore, Wallpaper } from '@/store/modules/BackgroundStore'
import useDictStore from '@/store/modules/DictStore'
import { storeToRefs } from 'pinia'
import {
    getWallpaperPage,
    WallpaperPageRequest,
    WallpaperPageResponse,
    incrementUsage
} from '@/api/background'
import { DictItem } from '@/api/dict'
import { debounce } from '@/utils/util'
import { getDictItemsByCode, dictConfig } from '@/config'
import { resolveResourceUrl } from '@/utils/resource-url-utils'

const props = defineProps<{
    modalOpen: boolean
}>()

const simpleEmptyImage = Empty.PRESENTED_IMAGE_SIMPLE
const screens = useBreakpoint()
const isMobile = computed(() => !screens.value.md)
const filterOpen = ref(false)
const descPopoverOpen = ref(false)

const backgroundPageData = reactive<WallpaperPageResponse>({})

const backgroundStore = useBackgroundStore()
const { background } = storeToRefs(backgroundStore)
const selectedBackgroundIndex = ref(background.value?.id)
const selectedBackground = ref<Wallpaper>(null)
const { backgroundSourceSelectedList } = storeToRefs(backgroundStore)

const videoRef = ref(null)

const dictStore = useDictStore()

const { sysDictList } = storeToRefs(dictStore)

if (background.value) {
    selectedBackground.value = background.value
}

const isCurrentApplied = computed(() =>
    Boolean(
        selectedBackground.value &&
            background.value &&
            selectedBackground.value.url === background.value.url
    )
)

const normalizedDescription = computed(() => selectedBackground.value?.description?.trim() || '')

const descPopoverStyles = {
    root: {
        maxWidth: 'min(320px, calc(100vw - 32px))'
    }
}

const filterPopoverStyles = {
    root: {
        width: 'min(260px, calc(100vw - 32px))'
    }
}

const desktopDescEllipsis = {
    rows: 2,
    expandable: 'collapsible' as const,
    symbol: (expanded: boolean) => (expanded ? '收起' : '展开')
}

const setBackground = () => {
    if (!selectedBackground.value || isCurrentApplied.value) {
        return
    }

    backgroundStore.setBackground(selectedBackground.value)

    incrementUsage(selectedBackground.value.id)
}

const previewWallpaper = () => {
    if (!selectedBackground.value) return
    backgroundStore.openPreview(selectedBackground.value)
}

const pageSizeOptions = ['12', '24', '36', '48']
const currentPage = ref<number>(1)
const currentPageSize = ref<number>(12)
const keyword = ref<string>('')
const selectedType = ref<string>('all')
const currentSource = ref<number>(undefined)
const loading = ref(false)

// 提取公共逻辑
const processDictList = (dictCode: string) => {
    let targetList: SelectProps['options'] = []
    try {
        const targetDicList: DictItem[] = getDictItemsByCode(sysDictList.value, dictCode)

        if (Array.isArray(targetDicList)) {
            targetList = targetDicList.map((item: DictItem) => ({
                value: item.value,
                label: item.name
            }))
        }
    } catch {
        return []
    }

    return targetList
}

const backgroundSourceList = computed<SelectProps['options']>(() =>
    processDictList(dictConfig.wallpaperSource.code)
)

const typeSegmentedOptions = computed(() => [
    { label: '全部', value: 'all' },
    ...(processDictList(dictConfig.wallpaperType.code) || []).map((item) => ({
        label: String(item.label),
        value: String(item.value)
    }))
])

const hasActiveFilters = computed(() =>
    Boolean(keyword.value || selectedType.value !== 'all' || currentSource.value !== undefined)
)

const hasPopoverFilters = computed(() =>
    Boolean(keyword.value || currentSource.value !== undefined)
)

const wallpaperPageRequest = reactive<WallpaperPageRequest>({
    page: currentPage.value,
    size: currentPageSize.value,
    source: currentSource.value,
    type: undefined,
    sourceList: backgroundSourceSelectedList.value.join(','),
    title: keyword.value
})

const onTypeChange = () => {
    currentPage.value = 1
}

const filterSourceOption = (input: string, option: any) => {
    return option.label.toLowerCase().indexOf(input.toLowerCase()) >= 0
}

const onSourceChange = () => {
    currentPage.value = 1
}

const hasLoaded = ref(false)
let requestSeq = 0

const initGallery = debounce(() => {
    requestSeq += 1
    const seq = requestSeq
    loading.value = true
    getWallpaperPage(wallpaperPageRequest)
        .then((res) => {
            if (seq !== requestSeq) return
            Object.assign(backgroundPageData, res.data)
        })
        .finally(() => {
            if (seq === requestSeq) {
                loading.value = false
            }
        })
}, 300)

const reset = () => {
    currentPage.value = 1
    selectedType.value = 'all'
    currentSource.value = undefined
    keyword.value = ''
    wallpaperPageRequest.title = ''
}

const reload = () => {
    currentPage.value = 1
    initGallery()
}

const syncWallpaperRequest = () => {
    Object.assign(wallpaperPageRequest, {
        page: currentPage.value,
        size: currentPageSize.value,
        title: keyword.value,
        type: selectedType.value === 'all' ? undefined : Number(selectedType.value),
        source: currentSource.value,
        sourceList: [],
        typeList: []
    })
}

watch(
    () => props.modalOpen,
    (open) => {
        if (!open) {
            filterOpen.value = false
            descPopoverOpen.value = false
            return
        }
        if (background.value) {
            selectedBackground.value = background.value
            selectedBackgroundIndex.value = background.value.id
        }
        if (!hasLoaded.value) {
            hasLoaded.value = true
            syncWallpaperRequest()
            initGallery()
        }
    },
    { immediate: true }
)

watch([currentPage, currentPageSize, keyword, selectedType, currentSource], () => {
    if (!hasLoaded.value) return
    syncWallpaperRequest()
    initGallery()
})

const onShowSizeChange = () => {
    currentPage.value = 1
}

const onKeywordChange = () => {
    currentPage.value = 1
}

const getImageSrc = (wallpaper: Wallpaper) => {
    if (!wallpaper) return ''

    if (wallpaper.source === 15) {
        return `//wsrv.nl/?url=${encodeURIComponent(resolveResourceUrl(wallpaper.url))}&w=320&h=180`
    }

    return resolveResourceUrl(
        wallpaper.poster && wallpaper.poster.trim() !== '' ? wallpaper.poster : wallpaper.url
    )
}

const selectImage = (index: number) => {
    descPopoverOpen.value = false
    selectedBackgroundIndex.value = index
    selectedBackground.value = backgroundPageData.records?.find(({ id }) => id === index)
}

const selectAndApply = (index: number) => {
    selectImage(index)
    setBackground()
}

const handleImageLoad = () => {
    // 图片加载成功处理函数
}
</script>

<template>
    <div class="gallery-root" :class="{ 'is-mobile': isMobile }">
        <!-- 桌面/平板端顶部固定预览条（上下结构） -->
        <div v-if="!isMobile && selectedBackground" class="desktop-preview-bar">
            <div
                class="desktop-preview-media"
                role="button"
                tabindex="0"
                title="点击全屏预览"
                @click="previewWallpaper"
                @keydown.enter.prevent="previewWallpaper"
            >
                <img
                    v-if="selectedBackground.type === 1"
                    id="backgroundImagePicture"
                    class="media"
                    :src="getImageSrc(selectedBackground)"
                    :alt="selectedBackground.title"
                    referrerpolicy="no-referrer"
                    @load="handleImageLoad"
                />
                <video
                    v-if="selectedBackground.type === 2"
                    ref="videoRef"
                    class="media"
                    autoplay
                    loop
                    muted
                    playsinline
                    disablepictureinpicture
                    :src="resolveResourceUrl(selectedBackground.url)"
                    :poster="resolveResourceUrl(selectedBackground.poster)"
                ></video>
                <span class="preview-expand-hint">
                    <ExpandOutlined />
                </span>
            </div>

            <div class="desktop-preview-info">
                <div class="preview-header-row">
                    <div class="preview-title ellipsisContent" :title="selectedBackground.title">
                        {{ selectedBackground.title }}
                    </div>
                    <div class="preview-sub ellipsisContent">
                        <span :title="selectedBackground.copyright">
                            ©
                            {{
                                selectedBackground.copyright &&
                                selectedBackground.copyright.startsWith('©')
                                    ? selectedBackground.copyright.substring(1)
                                    : selectedBackground.copyright
                            }}
                        </span>
                        <span v-if="selectedBackground.launchTime">
                            · {{ selectedBackground.launchTime.substring(0, 10) }}
                        </span>
                    </div>
                </div>

                <div v-if="normalizedDescription" class="preview-desc-wrap">
                    <a-typography-paragraph
                        :key="selectedBackground.id"
                        type="secondary"
                        class="preview-desc"
                        :ellipsis="desktopDescEllipsis"
                    >
                        {{ normalizedDescription }}
                    </a-typography-paragraph>
                </div>

                <a-space size="small" class="preview-actions">
                    <a-button
                        type="primary"
                        class="applyBgBtn"
                        :disabled="isCurrentApplied"
                        :icon="isCurrentApplied ? h(CheckOutlined) : undefined"
                        @click="setBackground"
                    >
                        {{ isCurrentApplied ? '当前使用中' : '设为背景' }}
                    </a-button>
                    <a-button :icon="h(EyeOutlined)" @click="previewWallpaper">预览</a-button>
                </a-space>
            </div>
        </div>

        <!-- 移动端顶部沉浸式大预览（上下结构） -->
        <div v-if="isMobile && selectedBackground" class="mobile-hero-preview">
            <div
                class="hero-media"
                role="button"
                tabindex="0"
                title="点击全屏预览"
                @click="previewWallpaper"
                @keydown.enter.prevent="previewWallpaper"
            >
                <img
                    v-if="selectedBackground.type === 1"
                    class="media"
                    :src="getImageSrc(selectedBackground)"
                    :alt="selectedBackground.title"
                    referrerpolicy="no-referrer"
                />
                <video
                    v-if="selectedBackground.type === 2"
                    class="media"
                    autoplay
                    loop
                    muted
                    playsinline
                    disablepictureinpicture
                    :src="resolveResourceUrl(selectedBackground.url)"
                    :poster="resolveResourceUrl(selectedBackground.poster)"
                ></video>

                <div class="hero-top-actions" @click.stop>
                    <a-popover
                        v-if="normalizedDescription"
                        v-model:open="descPopoverOpen"
                        trigger="click"
                        placement="bottomRight"
                        :title="selectedBackground.title"
                        :styles="descPopoverStyles"
                    >
                        <template #content>
                            <a-typography-paragraph type="secondary" class="desc-popover">
                                {{ normalizedDescription }}
                            </a-typography-paragraph>
                        </template>
                        <button
                            type="button"
                            class="hero-icon-btn"
                            aria-label="查看简介"
                            title="查看简介"
                        >
                            <InfoCircleOutlined />
                        </button>
                    </a-popover>
                    <button
                        type="button"
                        class="hero-icon-btn"
                        aria-label="全屏预览"
                        title="全屏预览"
                        @click="previewWallpaper"
                    >
                        <ExpandOutlined />
                    </button>
                </div>

                <div class="hero-overlay" @click.stop>
                    <div class="hero-meta">
                        <div class="hero-title ellipsisContent">{{ selectedBackground.title }}</div>
                        <div class="hero-sub ellipsisContent">
                            ©
                            {{
                                selectedBackground.copyright &&
                                selectedBackground.copyright.startsWith('©')
                                    ? selectedBackground.copyright.substring(1)
                                    : selectedBackground.copyright
                            }}
                        </div>
                    </div>

                    <a-button
                        type="primary"
                        size="small"
                        class="applyBgBtn hero-apply-btn"
                        :disabled="isCurrentApplied"
                        :icon="isCurrentApplied ? h(CheckOutlined) : undefined"
                        @click="setBackground"
                    >
                        {{ isCurrentApplied ? '使用中' : '应用' }}
                    </a-button>
                </div>
            </div>
        </div>

        <!-- 顶部极简单行工具栏：PC/平板平铺直出，移动端收纳进筛选气泡 -->
        <div class="gallery-toolbar">
            <a-segmented
                v-model:value="selectedType"
                class="type-segmented"
                :size="isMobile ? 'small' : 'middle'"
                :options="typeSegmentedOptions"
                @change="onTypeChange"
            />

            <template v-if="!isMobile">
                <a-input
                    v-model:value.trim="keyword"
                    class="toolbar-search"
                    placeholder="搜索壁纸..."
                    allow-clear
                    @change="onKeywordChange"
                >
                    <template #prefix>
                        <SearchOutlined class="search-icon" />
                    </template>
                </a-input>

                <a-select
                    v-model:value="currentSource"
                    class="toolbar-source"
                    show-search
                    allow-clear
                    placeholder="全部来源"
                    :options="backgroundSourceList"
                    :filter-option="filterSourceOption"
                    @change="onSourceChange"
                />
            </template>

            <div class="toolbar-actions">
                <a-button v-if="!isMobile && hasActiveFilters" type="text" @click="reset">
                    重置
                </a-button>

                <a-popover
                    v-if="isMobile"
                    v-model:open="filterOpen"
                    trigger="click"
                    placement="bottomRight"
                    :styles="filterPopoverStyles"
                >
                    <template #content>
                        <div class="filter-popover">
                            <div class="filter-field">
                                <div class="filter-label">关键词</div>
                                <a-input
                                    v-model:value.trim="keyword"
                                    placeholder="搜索壁纸关键字"
                                    allow-clear
                                    @change="onKeywordChange"
                                >
                                    <template #prefix>
                                        <SearchOutlined class="search-icon" />
                                    </template>
                                </a-input>
                            </div>
                            <div class="filter-field">
                                <div class="filter-label">壁纸来源</div>
                                <a-select
                                    v-model:value="currentSource"
                                    style="width: 100%"
                                    show-search
                                    allow-clear
                                    placeholder="全部来源"
                                    :options="backgroundSourceList"
                                    :filter-option="filterSourceOption"
                                    @change="onSourceChange"
                                />
                            </div>
                            <div class="filter-footer">
                                <a-button
                                    type="link"
                                    size="small"
                                    :disabled="!hasActiveFilters"
                                    @click="reset"
                                >
                                    重置全部筛选
                                </a-button>
                            </div>
                        </div>
                    </template>
                    <a-badge :dot="hasPopoverFilters" :offset="[-4, 4]">
                        <a-tooltip title="筛选">
                            <a-button
                                :size="isMobile ? 'small' : 'middle'"
                                :icon="h(FilterOutlined)"
                                aria-label="筛选"
                            />
                        </a-tooltip>
                    </a-badge>
                </a-popover>

                <a-tooltip title="刷新">
                    <a-button
                        :size="isMobile ? 'small' : 'middle'"
                        :icon="h(ReloadOutlined)"
                        aria-label="刷新"
                        @click="reload"
                    />
                </a-tooltip>
            </div>
        </div>

        <!-- 主体壁纸网格（独立细滚动条） -->
        <div class="gallery-scroll backgroundSelectionSection">
            <a-spin :spinning="loading">
                <a-empty
                    v-if="
                        !loading &&
                        (!backgroundPageData.records || backgroundPageData.records.length === 0)
                    "
                    :image="simpleEmptyImage"
                    description="暂无匹配的背景壁纸"
                    class="gallery-empty"
                />
                <div v-else class="background-grid">
                    <div
                        v-for="item in backgroundPageData.records"
                        :key="item.id"
                        class="wallpaper-card"
                        :class="{ 'is-selected': item.id === selectedBackgroundIndex }"
                        role="button"
                        tabindex="0"
                        :aria-pressed="item.id === selectedBackgroundIndex"
                        :title="item.title"
                        @click="selectImage(item.id)"
                        @dblclick="selectAndApply(item.id)"
                        @keydown.enter.prevent="selectImage(item.id)"
                        @keydown.space.prevent="selectImage(item.id)"
                    >
                        <div class="wallpaper-thumb">
                            <a-image
                                :src="getImageSrc(item)"
                                :alt="item.title"
                                :preview="false"
                                referrerpolicy="no-referrer"
                                @load="handleImageLoad"
                                fallback="data:image/png;base64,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"
                            >
                                <template #placeholder>
                                    <a-skeleton-image active class="wallpaper-skeleton" />
                                </template>
                            </a-image>

                            <div class="wallpaper-badges">
                                <span
                                    v-if="background && item.id === background.id"
                                    class="badge-pill badge-current"
                                >
                                    当前
                                </span>
                                <span
                                    v-if="item.type === 2"
                                    class="badge-video-icon"
                                    title="动态壁纸"
                                >
                                    <VideoCameraOutlined />
                                </span>
                            </div>

                            <div v-if="item.title" class="wallpaper-caption">
                                <span class="wallpaper-title">{{ item.title }}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </a-spin>
        </div>

        <!-- 桌面/平板端底部分页 -->
        <div v-if="!isMobile" class="gallery-footer">
            <a-pagination
                v-model:current="currentPage"
                v-model:page-size="currentPageSize"
                :total="backgroundPageData.total"
                :page-size-options="pageSizeOptions"
                show-size-changer
                responsive
                size="small"
                :show-total="(total, range) => `第 ${range[0]}-${range[1]} 张，共 ${total} 张`"
                @showSizeChange="onShowSizeChange"
            />
        </div>

        <!-- 移动端底部固定极简分页 -->
        <div v-if="isMobile" class="mobile-footer">
            <a-pagination
                v-model:current="currentPage"
                v-model:page-size="currentPageSize"
                :total="backgroundPageData.total"
                simple
                size="small"
            />
        </div>
    </div>
</template>

<style scoped lang="scss">
.gallery-root {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-height: 0;
    overflow: hidden;

    &.is-mobile {
        height: 100%;
    }
}

.ellipsisContent {
    max-width: 100%;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}

.desktop-preview-bar {
    display: flex;
    flex-shrink: 0;
    gap: 16px;
    align-items: stretch;
    margin-bottom: 12px;
    padding: 12px;
    background: var(--colorFillQuaternary, rgba(0, 0, 0, 0.02));
    border: 1px solid var(--colorBorderSecondary);
    border-radius: calc(var(--borderRadiusLG, 8) * 1px);

    .desktop-preview-media {
        position: relative;
        flex: 0 0 248px;
        width: 248px;
        height: 140px;
        overflow: hidden;
        background: var(--colorFillTertiary);
        border-radius: calc(var(--borderRadius, 6) * 1px);
        cursor: pointer;

        .media {
            display: block;
            width: 100%;
            height: 100%;
            object-fit: cover;
            transition: transform 0.28s ease;
        }

        .preview-expand-hint {
            position: absolute;
            top: 8px;
            right: 8px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 28px;
            height: 28px;
            color: #fff;
            font-size: 13px;
            background: rgba(0, 0, 0, 0.48);
            border-radius: 50%;
            backdrop-filter: blur(6px);
            opacity: 0.85;
            transition: opacity 0.2s ease, transform 0.2s ease;
        }

        &:hover {
            .media {
                transform: scale(1.03);
            }

            .preview-expand-hint {
                transform: scale(1.06);
                opacity: 1;
            }
        }
    }

    .desktop-preview-info {
        display: flex;
        flex: 1;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
    }

    .preview-header-row {
        display: flex;
        gap: 10px;
        align-items: baseline;
        min-width: 0;
    }

    .preview-title {
        flex-shrink: 1;
        min-width: 0;
        font-weight: 600;
        font-size: 16px;
        line-height: 1.4;
    }

    .preview-sub {
        flex-shrink: 0;
        color: var(--colorTextSecondary);
        font-size: 12px;
    }

    .preview-desc-wrap {
        max-height: 68px;
        margin-top: 6px;
        overflow-y: auto;
        overscroll-behavior: contain;
        scrollbar-width: thin;
        scrollbar-color: var(--colorBorderSecondary) transparent;

        &::-webkit-scrollbar {
            width: 4px;
        }

        &::-webkit-scrollbar-thumb {
            background: var(--colorBorderSecondary);
            border-radius: 999px;
        }
    }

    .preview-desc {
        margin-bottom: 0;
        font-size: 12px;
        line-height: 1.6;
        white-space: pre-wrap;
        word-break: break-word;
    }

    .preview-actions {
        margin-top: auto;
        padding-top: 10px;
    }
}

.gallery-toolbar {
    display: flex;
    flex-shrink: 0;
    gap: 10px;
    align-items: center;
    margin-bottom: 10px;

    .type-segmented {
        flex-shrink: 0;
    }

    .toolbar-search {
        flex: 1;
        min-width: 140px;
        max-width: 220px;
    }

    .toolbar-source {
        flex-shrink: 0;
        width: 156px;
    }

    .search-icon {
        color: var(--colorTextSecondary);
    }

    .toolbar-actions {
        display: flex;
        flex-shrink: 0;
        gap: 4px;
        align-items: center;
        margin-left: auto;
    }
}

.filter-popover {
    display: flex;
    flex-direction: column;
    gap: 12px;

    .filter-field {
        display: flex;
        flex-direction: column;
        gap: 6px;
    }

    .filter-label {
        color: var(--colorTextSecondary);
        font-size: 12px;
    }

    .filter-footer {
        display: flex;
        justify-content: flex-end;
        margin-top: -4px;
    }
}

.gallery-scroll {
    flex: 1;
    min-height: 0;
    padding: 4px 6px 4px 2px;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--colorBorderSecondary) transparent;

    &::-webkit-scrollbar {
        width: 5px;
    }

    &::-webkit-scrollbar-thumb {
        background: var(--colorBorderSecondary);
        border-radius: 999px;
    }

    .gallery-empty {
        margin-block: 40px;
    }

    .background-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
        width: 100%;
    }

    .wallpaper-card {
        position: relative;
        overflow: hidden;
        background: var(--colorFillTertiary);
        border-radius: calc(var(--borderRadiusLG, 8) * 1px);
        cursor: pointer;
        transition: transform 0.2s ease, box-shadow 0.2s ease;

        &:hover {
            transform: translateY(-2px);
            box-shadow: 0 6px 14px rgba(0, 0, 0, 0.12);

            .wallpaper-thumb :deep(.ant-image-img) {
                transform: scale(1.04);
            }

            .wallpaper-caption {
                opacity: 1;
            }
        }

        &:focus-visible {
            outline: 2px solid var(--primaryColor);
            outline-offset: 2px;
        }

        &.is-selected {
            box-shadow: 0 0 0 2px var(--colorBgContainer), 0 0 0 4px var(--primaryColor);
        }
    }

    .wallpaper-thumb {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        overflow: hidden;

        :deep(.ant-image),
        :deep(.ant-image-img) {
            display: block;
            width: 100%;
            height: 100%;
        }

        :deep(.ant-image-img) {
            object-fit: cover;
            transition: transform 0.28s ease;
        }

        :deep(.wallpaper-skeleton),
        :deep(.wallpaper-skeleton .ant-skeleton-image) {
            width: 100%;
            height: 100%;
        }
    }

    .wallpaper-badges {
        position: absolute;
        top: 6px;
        left: 6px;
        z-index: 2;
        display: flex;
        gap: 4px;
        align-items: center;
        pointer-events: none;
    }

    .badge-pill {
        display: inline-flex;
        align-items: center;
        padding: 1px 6px;
        color: #fff;
        font-weight: 500;
        font-size: 11px;
        line-height: 18px;
        background: var(--primaryColor);
        border-radius: 999px;
    }

    .badge-video-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 22px;
        height: 22px;
        color: #fff;
        font-size: 12px;
        background: rgba(0, 0, 0, 0.48);
        border-radius: 50%;
        backdrop-filter: blur(6px);
    }

    .wallpaper-caption {
        position: absolute;
        right: 0;
        bottom: 0;
        left: 0;
        z-index: 2;
        padding: 16px 8px 6px;
        background: linear-gradient(to top, rgba(0, 0, 0, 0.68), transparent);
        opacity: 0;
        transition: opacity 0.2s ease;
        pointer-events: none;
    }

    .wallpaper-title {
        display: block;
        overflow: hidden;
        color: #fff;
        font-size: 12px;
        line-height: 1.3;
        white-space: nowrap;
        text-overflow: ellipsis;
    }
}

.gallery-footer {
    display: flex;
    flex-shrink: 0;
    justify-content: flex-end;
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px solid var(--colorBorderSecondary);
}

.mobile-hero-preview {
    flex-shrink: 0;
    margin-bottom: 10px;

    .hero-media {
        position: relative;
        width: 100%;
        aspect-ratio: 16 / 9;
        overflow: hidden;
        background: var(--colorFillTertiary);
        border-radius: calc(var(--borderRadiusLG, 8) * 1px);
        cursor: pointer;

        .media {
            display: block;
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
    }

    .hero-top-actions {
        position: absolute;
        top: 8px;
        right: 8px;
        z-index: 2;
        display: flex;
        gap: 6px;
        align-items: center;
    }

    .hero-icon-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        padding: 0;
        color: #fff;
        font-size: 13px;
        background: rgba(0, 0, 0, 0.45);
        border: none;
        border-radius: 50%;
        cursor: pointer;
        backdrop-filter: blur(8px);
        transition: background-color 0.2s ease;

        &:hover {
            background: rgba(0, 0, 0, 0.65);
        }
    }

    .hero-overlay {
        position: absolute;
        right: 0;
        bottom: 0;
        left: 0;
        z-index: 2;
        display: flex;
        gap: 10px;
        align-items: flex-end;
        padding: 28px 10px 10px;
        background: linear-gradient(
            to top,
            rgba(0, 0, 0, 0.78) 0%,
            rgba(0, 0, 0, 0.36) 58%,
            transparent 100%
        );
    }

    .hero-meta {
        flex: 1;
        min-width: 0;
    }

    .hero-title {
        color: #fff;
        font-weight: 600;
        font-size: 14px;
        line-height: 1.35;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.4);
    }

    .hero-sub {
        margin-top: 2px;
        color: rgba(255, 255, 255, 0.78);
        font-size: 11px;
        line-height: 1.3;
    }

    .hero-apply-btn {
        flex-shrink: 0;

        &:disabled {
            color: rgba(255, 255, 255, 0.92);
            background: rgba(255, 255, 255, 0.22);
            border-color: rgba(255, 255, 255, 0.28);
            backdrop-filter: blur(8px);
        }
    }
}

.mobile-footer {
    display: flex;
    flex-shrink: 0;
    justify-content: center;
    margin-top: 8px;
    padding-top: 8px;
    border-top: 1px solid var(--colorBorderSecondary);
}

.desc-popover {
    max-height: 36dvh;
    margin-bottom: 0;
    overflow-y: auto;
    font-size: 12px;
    line-height: 1.6;
    white-space: pre-wrap;
    word-break: break-word;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    scrollbar-color: var(--colorBorderSecondary) transparent;

    &::-webkit-scrollbar {
        width: 4px;
    }

    &::-webkit-scrollbar-thumb {
        background: var(--colorBorderSecondary);
        border-radius: 999px;
    }
}

@media (max-width: 991px) {
    .desktop-preview-bar {
        .desktop-preview-media {
            flex-basis: 214px;
            width: 214px;
            height: 120px;
        }
    }

    .gallery-scroll .background-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 10px;
    }
}

@media (max-width: 767px) {
    .gallery-toolbar {
        margin-bottom: 8px;
    }

    .gallery-scroll {
        padding: 2px 4px 2px 2px;

        .background-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 8px;
        }

        .wallpaper-caption {
            display: none;
        }
    }
}
</style>
