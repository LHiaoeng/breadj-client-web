<script setup lang="ts">
import { computed, h, nextTick, onMounted, ref } from 'vue'
import { FloatButton, Grid, theme } from 'ant-design-vue'
import type { AnchorProps } from 'ant-design-vue'
import {
    BarChartOutlined,
    ClockCircleOutlined,
    ExclamationCircleOutlined,
    EyeOutlined,
    MoreOutlined,
    QuestionCircleOutlined,
    RedoOutlined
} from '@ant-design/icons-vue'
import { projectSlogan, projectTitle } from '@/config'
import LogoSvg from '@/components/common/LogoSvg.vue'
import ChromaColorCircle from '@/components/common/ChromaColorCircle.vue'
import useMythicShopStore from '@/store/modules/MythicShopStore'
import type { MythicShopViewMode } from '@/store/modules/MythicShopStore'
import type { Item } from '../types'
import {
    formatDate,
    getCategoryAnchorId,
    getCategoryName,
    getCategoryTypeName,
    getItemTagConfig,
    getTimeUntilRefresh
} from '../helpers'
import ItemInfoPopover from './ItemInfoPopover.vue'
import {
    useAnchorNavigation,
    useAutoRefresh,
    useExternalLinks,
    useImagePreview,
    useItemDetails,
    useShopData
} from '../composables'

const FloatBackTop = FloatButton.BackTop

// ==================== Ant Design Vue 4 Token & Breakpoint ====================
const { useToken } = theme
const { token } = useToken()
const screens = Grid.useBreakpoint()

const isDesktop = computed(() => Boolean(screens.value.lg))
const gridColumns = computed(() => {
    if (screens.value.xl) return 4
    if (screens.value.md) return 3
    return 2
})

const pageTokenVars = computed(() => ({
    '--ms-fill-alter': token.value.colorFillAlter,
    '--ms-border': token.value.colorBorderSecondary,
    '--ms-primary': token.value.colorPrimary,
    '--ms-text': token.value.colorText,
    '--ms-text-secondary': token.value.colorTextSecondary,
    '--ms-text-tertiary': token.value.colorTextTertiary,
    '--ms-radius-lg': `${token.value.borderRadiusLG}px`,
    '--ms-shadow': token.value.boxShadowTertiary
}))

// ==================== 视图切换 ====================
const mythicShopStore = useMythicShopStore()
const viewMode = computed<MythicShopViewMode>({
    get: () => mythicShopStore.viewMode,
    set: (val) => mythicShopStore.setViewMode(val)
})
const viewOptions = [
    { label: '默认视图', value: 'default' },
    { label: 'LOL 客户端视图', value: 'lcu' }
]

// ==================== Composables ====================
const shopData = useShopData()
const {
    loading,
    updateTime,
    shopData: shopDataRef,
    groupedProducts,
    isSortingEnabled,
    selectedCategoryTypes,
    availableCategoryTypes,
    orderedGroupedProducts,
    groupTimeInfo,
    groupTimeConsistency,
    sortRuleDescription,
    forceTimeUpdate,
    loadShopData,
    toggleSelectAll,
    isAllSelected
} = shopData

const itemDetails = useItemDetails(groupedProducts)
const {
    tencentChromasInfo,
    tencentChromasLoading,
    chromaColors,
    chromaLoading,
    itemStatistics,
    itemStatisticsLoading,
    itemInfos,
    itemInfoLoading,
    fetchItemStatistics,
    fetchItemInfo,
    onImageLoad,
    getLastPurchaseTime,
    hasSameSeriesChromas
} = itemDetails

const { getFilteredActions, handleAction } = useExternalLinks()
const { setupTimeUpdateTimer } = useAutoRefresh(forceTimeUpdate)
const imagePreview = useImagePreview()

// ==================== 搜索与展示分组 ====================
const searchQuery = ref('')

const displayGroupedProducts = computed<Record<string, Item[]>>(() => {
    const keyword = searchQuery.value.trim().toLowerCase()
    if (!keyword) return orderedGroupedProducts.value

    const result: Record<string, Item[]> = {}
    Object.entries(orderedGroupedProducts.value).forEach(([groupName, items]) => {
        const matched = items.filter((item) => {
            const name = (item.shopItemName || '').toLowerCase()
            const heroName = (item.heroInfo?.name || '').toLowerCase()
            const alias = (item.heroInfo?.alias || '').toLowerCase()
            const keywords = (item.heroInfo?.keywords || '').toLowerCase()
            return (
                name.includes(keyword) ||
                heroName.includes(keyword) ||
                alias.includes(keyword) ||
                keywords.includes(keyword)
            )
        })
        if (matched.length > 0) result[groupName] = matched
    })
    return result
})

const totalVisibleCount = computed(() =>
    Object.values(displayGroupedProducts.value).reduce((sum, items) => sum + items.length, 0)
)

const hasVisibleItems = computed(() => totalVisibleCount.value > 0)

const { anchorItems, handleAnchorFromUrl } = useAnchorNavigation(displayGroupedProducts)

const anchorItemsWithCount = computed<AnchorProps['items']>(() => {
    return (anchorItems.value || []).map((anchor) => {
        const groupEntry = Object.entries(displayGroupedProducts.value).find(
            ([groupKey]) => getCategoryAnchorId(groupKey) === anchor.key || groupKey === anchor.key
        )
        const count = groupEntry ? groupEntry[1].length : 0
        return {
            ...anchor,
            title: count > 0 ? `${anchor.title} (${count})` : anchor.title
        }
    })
})

const toggleCategoryType = (type: string, checked: boolean) => {
    if (checked) {
        if (!selectedCategoryTypes.value.includes(type)) {
            selectedCategoryTypes.value = [...selectedCategoryTypes.value, type]
        }
    } else {
        selectedCategoryTypes.value = selectedCategoryTypes.value.filter((t) => t !== type)
    }
}

const resetFilters = () => {
    searchQuery.value = ''
    selectedCategoryTypes.value = [...availableCategoryTypes.value]
}

// ==================== 图片/视频与稳定索引 ====================
const productImages = ref<Record<string, HTMLElement>>({})

const setProductImageRef = (key: string, el: unknown) => {
    if (el instanceof HTMLElement) {
        productImages.value[key] = el
    } else {
        delete productImages.value[key]
    }
}

const getOriginalItemIndex = (groupName: string, item: Item, fallbackIdx: number): number => {
    const rawList = groupedProducts.value[groupName]
    if (!rawList) return fallbackIdx
    const idx = rawList.findIndex((raw) => raw.instanceId === item.instanceId)
    return idx >= 0 ? idx : fallbackIdx
}

const getChromaCacheKey = (groupName: string, item: Item, fallbackIdx: number): string =>
    `${groupName}-${getOriginalItemIndex(groupName, item, fallbackIdx)}`

const hasVideoWallpaper = (item: Item): boolean => {
    return !!item.wallpaperList?.some((w) => w.type === 2)
}

const getVideoWallpaperUrl = (item: Item): string | undefined => {
    return item.wallpaperList?.find((w) => w.type === 2)?.url
}

const getVideoImgUrl = (item: Item): string | undefined => {
    return item.wallpaperList?.find((w) => w.type === 1)?.url
}

const handleImageError = (e: Event, item: Item) => {
    const target = e.target as HTMLImageElement
    if (!target.dataset.errorHandled && item.bakAssetsUrl && target.src !== item.bakAssetsUrl) {
        target.dataset.errorHandled = 'true'
        target.src = item.bakAssetsUrl
    }
}

// ==================== 事件处理 ====================
const handleHoverStatistics = (visible: boolean, item: Item) => {
    if (visible) fetchItemStatistics(item)
}

const handleItemInfoPopover = (visible: boolean, item: Item) => {
    if (visible) fetchItemInfo(item)
}

const handlePreview = (groupName: string, item: Item) => {
    const el = productImages.value[`${groupName}-${item.instanceId}`]
    const chromasInfo = tencentChromasInfo.value[item.itemId]
    if (el instanceof HTMLImageElement) {
        imagePreview.show(el.src, item, chromasInfo)
    } else {
        imagePreview.show(
            getVideoImgUrl(item) || item.assetsUrl || item.bakAssetsUrl,
            item,
            chromasInfo
        )
    }
}

// ==================== 生命周期 ====================
onMounted(async () => {
    await loadShopData()
    setupTimeUpdateTimer()

    await nextTick()
    handleAnchorFromUrl()
})
</script>

<template>
    <div class="mythic-shop" :style="pageTokenVars">
        <!-- 单行页头：品牌标题 + 更新时间 + 视图切换 -->
        <header class="shop-header">
            <div class="header-left">
                <button
                    type="button"
                    class="clickable-header"
                    :title="`${projectTitle} - ${projectSlogan}`"
                    @click="$router.push('/')"
                >
                    <LogoSvg class="logo" />
                    <span class="header-title">英雄联盟神话商店</span>
                </button>
                <span v-if="updateTime" class="update-time">更新于 {{ updateTime }}</span>
            </div>
            <div class="header-right">
                <a-segmented v-model:value="viewMode" :options="viewOptions" />
            </div>
        </header>

        <!-- 首次加载骨架屏（1:1 贴合真实双栏、工具栏、分组与商品卡片结构） -->
        <div v-if="loading && !shopDataRef" class="shop-content">
            <aside v-if="isDesktop" class="anchor-wrapper">
                <a-card size="small" class="anchor-card" :bordered="false">
                    <div class="skeleton-anchor-list">
                        <a-skeleton-input
                            v-for="n in 4"
                            :key="n"
                            active
                            size="small"
                            class="skeleton-anchor-item"
                        />
                    </div>
                </a-card>
            </aside>

            <main class="content-wrapper">
                <a-card size="small" class="toolbar-card" :bordered="false">
                    <div class="toolbar-top">
                        <a-skeleton-input active class="skeleton-search" />
                        <div class="toolbar-sort">
                            <a-skeleton-button active size="small" />
                            <a-skeleton-button active size="small" />
                        </div>
                    </div>
                    <div class="toolbar-filters">
                        <a-skeleton-button
                            v-for="n in 6"
                            :key="n"
                            active
                            size="small"
                            class="skeleton-filter-tag"
                        />
                    </div>
                </a-card>

                <a-card :bordered="false" class="section-card">
                    <template #title>
                        <div class="section-title-wrap">
                            <a-skeleton-input active size="small" class="skeleton-section-title" />
                        </div>
                    </template>
                    <template #extra>
                        <a-skeleton-button active size="small" class="skeleton-section-timer" />
                    </template>

                    <div class="product-grid" :style="{ '--columns': gridColumns }">
                        <a-card v-for="n in 8" :key="n" class="product-card">
                            <template #cover>
                                <div class="skeleton-cover">
                                    <a-skeleton-image active class="skeleton-cover-img" />
                                </div>
                            </template>

                            <template #actions>
                                <a-skeleton-avatar active :size="16" shape="square" />
                                <a-skeleton-avatar active :size="16" shape="square" />
                                <a-skeleton-avatar active :size="16" shape="square" />
                            </template>

                            <div class="product-body">
                                <a-skeleton-input active size="small" class="skeleton-card-title" />
                                <div class="price-row">
                                    <a-skeleton-avatar active :size="18" />
                                    <a-skeleton-input
                                        active
                                        size="small"
                                        class="skeleton-card-price"
                                    />
                                </div>
                            </div>
                        </a-card>
                    </div>
                </a-card>
            </main>
        </div>

        <div v-else-if="shopDataRef" class="shop-content">
            <!-- 左侧锚点导航（桌面端） -->
            <aside v-if="isDesktop && hasVisibleItems" class="anchor-wrapper">
                <a-card size="small" class="anchor-card" :bordered="false">
                    <a-anchor :items="anchorItemsWithCount" :target-offset="116" />
                </a-card>
            </aside>

            <!-- 主内容区 -->
            <main class="content-wrapper">
                <!-- 合并式紧凑工具栏（搜索 + 排序 + 类型胶囊筛选） -->
                <a-card size="small" class="toolbar-card" :bordered="false">
                    <div class="toolbar-top">
                        <a-input-search
                            v-model:value="searchQuery"
                            class="toolbar-search"
                            placeholder="搜索皮肤、英雄或炫彩..."
                            allow-clear
                        />
                        <div class="toolbar-sort">
                            <span class="toolbar-count">共 {{ totalVisibleCount }} 件</span>
                            <a-divider type="vertical" />
                            <span class="toolbar-label">智能排序</span>
                            <a-switch
                                v-model:checked="isSortingEnabled"
                                size="small"
                                checked-children="开"
                                un-checked-children="关"
                            />
                            <a-popover placement="bottomRight" trigger="hover">
                                <template #content>
                                    <div class="sort-rule-content">
                                        <div class="sort-rule-title">排序规则：</div>
                                        <div v-for="(rule, i) in sortRuleDescription" :key="i">
                                            {{ rule }}
                                        </div>
                                    </div>
                                </template>
                                <question-circle-outlined class="sort-help-icon" />
                            </a-popover>
                        </div>
                    </div>

                    <div class="toolbar-filters">
                        <span class="filter-label">分类</span>
                        <div class="filter-tags">
                            <a-checkable-tag :checked="isAllSelected" @change="toggleSelectAll">
                                全部
                            </a-checkable-tag>
                            <a-checkable-tag
                                v-for="type in availableCategoryTypes"
                                :key="type"
                                :checked="selectedCategoryTypes.includes(type)"
                                @change="(checked: boolean) => toggleCategoryType(type, checked)"
                            >
                                {{ type === 'CHROMAS' ? '炫彩' : getCategoryTypeName(type) }}
                            </a-checkable-tag>
                        </div>
                        <a-tooltip title="重置搜索与筛选">
                            <a-button
                                :icon="h(RedoOutlined)"
                                size="small"
                                type="text"
                                @click="resetFilters"
                            />
                        </a-tooltip>
                    </div>
                </a-card>

                <!-- 筛选/搜索无结果空状态 -->
                <a-card v-if="!hasVisibleItems" class="empty-card" :bordered="false">
                    <a-empty description="没有找到符合条件的神话商店道具">
                        <a-button type="primary" @click="resetFilters">重置搜索与筛选</a-button>
                    </a-empty>
                </a-card>

                <!-- 商品分组 -->
                <a-card
                    v-for="(items, groupName) in displayGroupedProducts"
                    :id="getCategoryAnchorId(groupName as string)"
                    :key="groupName"
                    :bordered="false"
                    class="section-card"
                >
                    <template #title>
                        <div class="section-title-wrap">
                            <span class="section-title-text">
                                {{ getCategoryName(groupName as string) }}
                            </span>
                            <span class="section-count-badge">{{ items.length }}</span>
                        </div>
                    </template>

                    <template #extra>
                        <a-tag
                            v-if="groupTimeInfo[groupName] && groupTimeConsistency[groupName]"
                            color="processing"
                            :bordered="false"
                            class="section-timer-tag"
                        >
                            <template #icon>
                                <clock-circle-outlined />
                            </template>
                            <span>
                                剩余 {{ groupTimeInfo[groupName].timeUntilRefresh }} ·
                                {{ formatDate(groupTimeInfo[groupName].endTime) }} 刷新
                            </span>
                        </a-tag>
                    </template>

                    <!-- 商品网格 -->
                    <div class="product-grid" :style="{ '--columns': gridColumns }">
                        <a-card
                            v-for="(item, itemIndex) in items"
                            :key="item.instanceId"
                            class="product-card"
                            :class="{
                                'chromas-card': item.isChromas === '1',
                                'ward-skin-card': item.categoryType === 'WARD_SKIN'
                            }"
                            hoverable
                        >
                            <template #cover>
                                <div
                                    class="product-image"
                                    :class="{
                                        'chroma-bg': item.isChromas === '1',
                                        'icon-mode': item.categoryType === 'SUMMONER_ICON',
                                        'contain-mode':
                                            item.isChromas !== '1' &&
                                            (item.categoryType === 'WARD_SKIN' ||
                                                item.categoryType === 'EMOTE')
                                    }"
                                >
                                    <!-- 动态视频壁纸 -->
                                    <video
                                        v-if="hasVideoWallpaper(item)"
                                        :ref="
                                            (el) =>
                                                setProductImageRef(
                                                    `${groupName}-${item.instanceId}`,
                                                    el
                                                )
                                        "
                                        :src="getVideoWallpaperUrl(item)"
                                        autoplay
                                        muted
                                        loop
                                        playsinline
                                        class="product-media"
                                        @click="imagePreview.show(getVideoImgUrl(item))"
                                    />
                                    <!-- 静态图片 -->
                                    <img
                                        v-else
                                        :ref="
                                            (el) =>
                                                setProductImageRef(
                                                    `${groupName}-${item.instanceId}`,
                                                    el
                                                )
                                        "
                                        :src="item.assetsUrl || item.bakAssetsUrl"
                                        :alt="item.shopItemName"
                                        loading="lazy"
                                        class="product-media"
                                        @click="
                                            imagePreview.show(
                                                ($event.target as HTMLImageElement).src,
                                                item,
                                                tencentChromasInfo[item.itemId]
                                            )
                                        "
                                        @load="
                                            onImageLoad(
                                                item,
                                                groupName as string,
                                                getOriginalItemIndex(
                                                    groupName as string,
                                                    item,
                                                    itemIndex
                                                )
                                            )
                                        "
                                        @error="(e) => handleImageError(e, item)"
                                    />

                                    <!-- 封面左上角毛玻璃类型微标 -->
                                    <div class="cover-badges">
                                        <span
                                            v-for="(tag, i) in getItemTagConfig(
                                                item.categoryType,
                                                item.isChromas
                                            )"
                                            :key="i"
                                            class="cover-badge"
                                        >
                                            {{ tag.text }}
                                        </span>
                                        <span
                                            v-if="
                                                item.isChromas === '1' &&
                                                tencentChromasInfo[item.itemId]?.tencentChromas
                                            "
                                            class="cover-badge is-prestige"
                                        >
                                            臻彩
                                        </span>
                                    </div>

                                    <!-- 单独的剩余时间（时间不一致时） -->
                                    <div v-if="!groupTimeConsistency[groupName]" class="time-badge">
                                        剩余 {{ getTimeUntilRefresh(item.endTime) }}
                                    </div>

                                    <!-- 炫彩颜色圆圈 -->
                                    <ChromaColorCircle
                                        v-if="item.isChromas === '1'"
                                        :colors="
                                            chromaColors[
                                                getChromaCacheKey(
                                                    groupName as string,
                                                    item,
                                                    itemIndex
                                                )
                                            ]
                                        "
                                        :loading="
                                            chromaLoading[
                                                getChromaCacheKey(
                                                    groupName as string,
                                                    item,
                                                    itemIndex
                                                )
                                            ]
                                        "
                                    />
                                </div>
                            </template>

                            <!-- 操作按钮 -->
                            <template #actions>
                                <a-tooltip title="大图预览">
                                    <eye-outlined
                                        @click="handlePreview(groupName as string, item)"
                                    />
                                </a-tooltip>

                                <!-- 统计 -->
                                <a-popover
                                    placement="top"
                                    :title="'\u201C' + item.shopItemName + '\u201D统计数据'"
                                    @openChange="(v: boolean) => handleHoverStatistics(v, item)"
                                >
                                    <template #content>
                                        <a-spin :spinning="itemStatisticsLoading[item.instanceId]">
                                            <div class="statistics-popover">
                                                <a-statistic
                                                    title="轮换次数"
                                                    :value="
                                                        itemStatistics[item.instanceId]?.total || 0
                                                    "
                                                />
                                                <a-statistic
                                                    title="上一次结束购买时间"
                                                    :value="getLastPurchaseTime(item.instanceId)"
                                                />
                                                <a-alert
                                                    style="margin-top: 10px"
                                                    message="统计数据自 2025-09-25 起"
                                                    banner
                                                />
                                            </div>
                                        </a-spin>
                                    </template>
                                    <bar-chart-outlined aria-label="轮换统计" />
                                </a-popover>

                                <!-- 炫彩信息 -->
                                <ItemInfoPopover
                                    v-if="item.isChromas === '1'"
                                    :item="item"
                                    :tencent-chromas-info="tencentChromasInfo[item.itemId]"
                                    :tencent-chromas-loading="tencentChromasLoading[item.itemId]"
                                    :item-info="itemInfos[item.instanceId]"
                                    :item-info-loading="itemInfoLoading[item.instanceId]"
                                    :preview-visible="imagePreview.visible.value"
                                    :fetch-item-info="fetchItemInfo"
                                    :set-img-visible="imagePreview.setVisible"
                                    @popover-change="(v: boolean) => handleItemInfoPopover(v, item)"
                                />

                                <!-- 更多操作 -->
                                <a-dropdown :trigger="['hover']">
                                    <MoreOutlined aria-label="更多操作" />
                                    <template #overlay>
                                        <a-menu>
                                            <a-menu-item
                                                v-for="action in getFilteredActions(
                                                    item,
                                                    groupName as string
                                                )"
                                                :key="action.key"
                                                @click="
                                                    handleAction(
                                                        action.key,
                                                        item,
                                                        groupName as string
                                                    )
                                                "
                                            >
                                                <icon-font
                                                    v-if="action.icon"
                                                    :type="action.icon"
                                                    style="margin-right: 8px"
                                                />
                                                <span style="font-weight: bold">
                                                    {{ action.label(item.shopItemName) }}
                                                </span>
                                            </a-menu-item>
                                        </a-menu>
                                    </template>
                                </a-dropdown>
                            </template>

                            <!-- 商品信息：标题 + 价格 -->
                            <div class="product-body">
                                <div class="product-name-row">
                                    <a-typography-text
                                        class="product-name-text"
                                        :ellipsis="{ tooltip: item.shopItemName }"
                                        :content="item.shopItemName"
                                    />
                                    <a-popover
                                        v-if="hasSameSeriesChromas(item)"
                                        placement="top"
                                        trigger="hover"
                                        title="同系列臻彩皮肤"
                                    >
                                        <template #content>
                                            <a-space direction="vertical">
                                                <a-typography-link
                                                    v-for="chroma in tencentChromasInfo[item.itemId]
                                                        ?.sameSeriesTencentChromasList"
                                                    :key="chroma.instanceId"
                                                    @click="
                                                        imagePreview.show(
                                                            `https://game.gtimg.cn/images/lol/act/a20230715chromahub/skin/site3-${chroma.instanceId}.jpg`
                                                        )
                                                    "
                                                >
                                                    {{ chroma.name }}
                                                    <eye-outlined />
                                                </a-typography-link>
                                            </a-space>
                                        </template>
                                        <exclamation-circle-outlined class="series-icon" />
                                    </a-popover>
                                </div>

                                <div
                                    v-if="item.currency"
                                    class="price-row"
                                    :title="`${item.finalDelta} ${item.currency.name}`"
                                >
                                    <img
                                        :src="item.currency.iconUrl"
                                        :alt="item.currency.name"
                                        class="currency-icon"
                                    />
                                    <span class="price">{{ item.finalDelta }}</span>
                                </div>
                            </div>
                        </a-card>
                    </div>
                </a-card>
            </main>
        </div>
    </div>

    <!-- 图片预览 -->
    <a-image
        :width="200"
        :src="imagePreview.previewUrl.value"
        :style="{ display: 'none' }"
        :preview="{
            visible: imagePreview.visible.value,
            onVisibleChange: imagePreview.setVisible
        }"
    />

    <!-- Ant Design Vue 4 回到顶部 -->
    <FloatBackTop :visibility-height="200" />
</template>

<style lang="scss" scoped>
.mythic-shop {
    max-width: 1240px;
    min-height: 100vh;
    margin: 0 auto;
    padding: 16px 20px 32px;
}

/* 单行页头 */
.shop-header {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 16px;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--ms-border);
}

.header-left {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 14px;
    align-items: baseline;
}

.clickable-header {
    display: inline-flex;
    gap: 8px;
    align-items: center;
    padding: 0;
    color: var(--ms-text);
    font-weight: 700;
    font-size: 20px;
    line-height: 1.3;
    background: transparent;
    border: none;
    cursor: pointer;
    transition: opacity 150ms ease;

    &:hover {
        opacity: 0.85;
    }

    .logo {
        width: 24px;
        height: 24px;
    }
}

.update-time {
    color: var(--ms-text-tertiary);
    font-size: 12px;
}

/* 骨架屏 */
.skeleton-anchor-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 4px 2px;
}

.skeleton-anchor-item {
    width: 100%;

    :deep(.ant-skeleton-input) {
        width: 100%;
        min-width: 0;
    }
}

.skeleton-search {
    width: 280px;
    max-width: 100%;

    :deep(.ant-skeleton-input) {
        width: 100%;
        min-width: 0;
    }
}

.skeleton-filter-tag {
    :deep(.ant-skeleton-button) {
        width: 56px;
        min-width: 56px;
    }
}

.skeleton-section-title {
    width: 128px;

    :deep(.ant-skeleton-input) {
        width: 128px;
        min-width: 0;
    }
}

.skeleton-section-timer {
    :deep(.ant-skeleton-button) {
        width: 180px;
    }
}

.skeleton-cover {
    position: relative;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    background: var(--ms-fill-alter);

    .skeleton-cover-img {
        display: block;
        width: 100%;
        height: 100%;

        :deep(.ant-skeleton-image) {
            width: 100%;
            height: 100%;
        }
    }
}

.skeleton-card-title {
    width: 82%;

    :deep(.ant-skeleton-input) {
        width: 100%;
        min-width: 0;
        height: 20px;
    }
}

.skeleton-card-price {
    width: 52px;

    :deep(.ant-skeleton-input) {
        width: 52px;
        min-width: 0;
        height: 18px;
    }
}

/* 主体布局 */
.shop-content {
    display: flex;
    gap: 18px;
    align-items: flex-start;
    margin-bottom: 24px;
}

.anchor-wrapper {
    position: sticky;
    top: 12px;
    flex: 0 0 184px;
}

.anchor-card {
    border: 1px solid var(--ms-border);
    border-radius: var(--ms-radius-lg);
    box-shadow: var(--ms-shadow);
}

.content-wrapper {
    flex: 1;
    min-width: 0;
}

/* 合并式紧凑吸顶工具栏 */
.toolbar-card {
    position: sticky;
    top: 12px;
    z-index: 50;
    margin-bottom: 16px;
    border: 1px solid var(--ms-border);
    border-radius: var(--ms-radius-lg);
    box-shadow: var(--ms-shadow);
}

.toolbar-top {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 16px;
    align-items: center;
    justify-content: space-between;
}

.toolbar-search {
    width: 280px;
    max-width: 100%;
}

.toolbar-sort {
    display: inline-flex;
    gap: 8px;
    align-items: center;
}

.toolbar-count {
    color: var(--ms-text-secondary);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
}

.toolbar-label {
    color: var(--ms-text-secondary);
    font-size: 13px;
}

.sort-help-icon {
    color: var(--ms-text-tertiary);
    cursor: pointer;
    transition: color 150ms ease;

    &:hover {
        color: var(--ms-primary);
    }
}

.toolbar-filters {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    margin-top: 10px;
    padding-top: 10px;
    border-top: 1px solid var(--ms-border);
}

.filter-label {
    flex-shrink: 0;
    color: var(--ms-text-tertiary);
    font-size: 12px;
}

.filter-tags {
    display: flex;
    flex: 1;
    flex-wrap: wrap;
    gap: 6px;
    align-items: center;
}

.empty-card {
    padding: 36px 0;
    border: 1px solid var(--ms-border);
    border-radius: var(--ms-radius-lg);
}

/* 分组卡片 */
.section-card {
    margin-bottom: 18px;
    border: 1px solid var(--ms-border);
    border-radius: var(--ms-radius-lg);
    box-shadow: var(--ms-shadow);
    scroll-margin-top: 116px;
}

.section-title-wrap {
    display: inline-flex;
    gap: 8px;
    align-items: center;
}

.section-title-text {
    font-weight: 600;
    font-size: 16px;
}

.section-count-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 22px;
    height: 20px;
    padding: 0 7px;
    color: var(--ms-text-secondary);
    font-weight: 500;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    background: var(--ms-fill-alter);
    border-radius: 999px;
}

.section-timer-tag {
    margin-right: 0;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
}

/* 商品网格 */
.product-grid {
    display: grid;
    grid-template-columns: repeat(var(--columns, 4), minmax(0, 1fr));
    gap: 14px;
}

.product-card {
    overflow: hidden;
    border: 1px solid var(--ms-border);
    border-radius: var(--ms-radius-lg);
    transition: border-color 180ms ease, box-shadow 180ms ease;

    &:hover {
        border-color: var(--ms-primary);
    }

    :deep(.ant-card-body) {
        padding: 12px 14px;
    }

    :deep(.ant-card-actions > li) {
        margin: 8px 0;
    }
}

/* 商品封面 */
.product-image {
    position: relative;
    z-index: 0;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    background: var(--ms-fill-alter);

    .product-media {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center 20%;
        cursor: zoom-in;
        transition: transform 240ms ease;
    }

    &:hover .product-media {
        transform: scale(1.04);
    }

    &.contain-mode {
        background-color: rgb(0 0 0 / 82%);

        .product-media {
            padding: 8px;
            object-fit: contain;
        }
    }

    &.icon-mode {
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: rgb(0 0 0 / 82%);

        .product-media {
            width: 112px;
            height: 112px;
            object-fit: cover;
            border-radius: 50%;
        }
    }

    &.chroma-bg {
        background: url('https://oss.breadj.com/lol/backgrounds/chroma_bg.png') center / cover
            no-repeat;

        .product-media {
            object-fit: contain;
        }
    }
}

.cover-badges {
    position: absolute;
    top: 8px;
    left: 8px;
    z-index: 2;
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    pointer-events: none;
}

.cover-badge {
    padding: 1px 6px;
    color: #fff;
    font-weight: 500;
    font-size: 11px;
    line-height: 18px;
    background: rgb(0 0 0 / 58%);
    border: 1px solid rgb(255 255 255 / 16%);
    border-radius: 4px;
    backdrop-filter: blur(4px);

    &.is-prestige {
        color: #f9e0ff;
        background: rgb(114 46 209 / 78%);
        border-color: rgb(211 173 247 / 40%);
    }
}

.time-badge {
    position: absolute;
    top: 8px;
    right: 8px;
    z-index: 2;
    padding: 1px 6px;
    color: #fff;
    font-size: 11px;
    line-height: 18px;
    background: rgb(0 0 0 / 64%);
    border-radius: 4px;
    backdrop-filter: blur(4px);
    pointer-events: none;
}

/* 商品信息体 */
.product-body {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.product-name-row {
    display: flex;
    gap: 6px;
    align-items: center;
    min-width: 0;
}

.product-name-text {
    flex: 1;
    min-width: 0;
    color: var(--ms-text);
    font-weight: 600;
    font-size: 14px;
    line-height: 20px;
}

.series-icon {
    flex-shrink: 0;
    color: #ff4d4f;
    cursor: pointer;
}

.price-row {
    display: inline-flex;
    gap: 4px;
    align-items: center;

    .currency-icon {
        width: 18px;
        height: 18px;
    }

    .price {
        color: #d4af37;
        font-weight: 700;
        font-size: 16px;
        font-variant-numeric: tabular-nums;
        line-height: 1;
    }
}

.sort-rule-content {
    max-width: 300px;
    font-size: 12px;

    .sort-rule-title {
        margin-bottom: 6px;
        font-weight: 600;
    }
}

.statistics-popover {
    min-width: 227px;
}

/* 响应式 */
@media (max-width: 768px) {
    .mythic-shop {
        padding: 12px 12px 24px;
    }

    .shop-header {
        margin-bottom: 12px;
    }

    .clickable-header {
        font-size: 17px;

        .logo {
            width: 20px;
            height: 20px;
        }
    }

    .toolbar-card {
        position: static;
    }

    .toolbar-search,
    .skeleton-search {
        width: 100%;
    }

    .toolbar-sort {
        justify-content: flex-end;
        width: 100%;
    }

    .product-grid {
        gap: 10px;
    }

    .product-card :deep(.ant-card-body) {
        padding: 10px;
    }

    .product-image.icon-mode .product-media {
        width: 84px;
        height: 84px;
    }

    .section-card {
        :deep(.ant-card-head) {
            padding: 10px 12px;
        }

        :deep(.ant-card-head-wrapper) {
            flex-wrap: wrap;
            gap: 6px 10px;
        }

        :deep(.ant-card-head-title) {
            padding: 0;
        }

        :deep(.ant-card-extra) {
            margin-left: 0;
            padding: 0;
        }
    }

    .section-timer-tag {
        max-width: 100%;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
    }
}
</style>
