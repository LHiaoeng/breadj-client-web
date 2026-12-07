<script setup lang="ts">
import { computed, h, nextTick, onMounted, ref } from 'vue'
import { BackTop as FloatBackTop, theme, useBreakpoint } from 'antdv-next'
import type { AnchorProps, MenuProps } from 'antdv-next'
import { ClockCircleOutlined, QuestionCircleOutlined, RedoOutlined } from '@antdv-next/icons'
import { projectSlogan, projectTitle } from '@/config'
import LogoSvg from '@/components/common/LogoSvg.vue'
import IconFont from '@/components/common/IconFont'
import useMythicShopStore from '@/store/modules/MythicShopStore'
import type { MythicShopViewMode } from '@/store/modules/MythicShopStore'
import type { Item } from '../types'
import { formatDate, getCategoryAnchorId, getCategoryName, getCategoryTypeName } from '../helpers'
import { formatLcuDuration } from '../lcuView/lcuHelpers'
import MythicShopCard from './MythicShopCard.vue'
import {
    useAnchorNavigation,
    useAutoRefresh,
    useExternalLinks,
    useImagePreview,
    useItemDetails,
    useShopData
} from '../composables'

// ==================== Antdv Next Token & Breakpoint ====================
const { useToken } = theme
const { token } = useToken()
const screens = useBreakpoint()

const isDesktop = computed(() => Boolean(screens.value.lg))
const isMobile = computed(() => !screens.value.md)
const gridColumns = computed(() => {
    if (screens.value.xl) return 4
    if (screens.value.md) return 3
    return 2
})

const isDarkMode = computed(() => token.value.colorBgBase === '#000')

const skeletonCardStyles = {
    body: {
        padding: 'var(--ms-card-body-padding, 12px 14px)'
    }
}

const sortPopoverStyles = {
    root: {
        maxWidth: 'calc(100vw - 24px)'
    }
}

const pageTokenVars = computed(() => ({
    '--ms-fill-alter': token.value.colorFillAlter,
    '--ms-fill-secondary': token.value.colorFillSecondary,
    '--ms-border': token.value.colorBorderSecondary,
    '--ms-primary': token.value.colorPrimary,
    '--ms-primary-bg': token.value.colorPrimaryBg,
    '--ms-primary-border': token.value.colorPrimaryBorder,
    '--ms-primary-text': token.value.colorPrimaryText,
    '--ms-error': token.value.colorError,
    '--ms-text': token.value.colorText,
    '--ms-text-secondary': token.value.colorTextSecondary,
    '--ms-text-tertiary': token.value.colorTextTertiary,
    '--ms-radius-lg': `${token.value.borderRadiusLG}px`,
    '--ms-shadow': token.value.boxShadowTertiary,
    '--ms-card-hover-shadow': token.value.boxShadowSecondary,
    '--ms-stage-highlight': isDarkMode.value ? 'rgb(255 255 255 / 7%)' : '#f8fafc',
    '--ms-stage-bg': isDarkMode.value ? 'rgb(0 0 0 / 30%)' : '#e9eef5',
    '--ms-stage-drop-shadow': isDarkMode.value
        ? '0 8px 18px rgb(0 0 0 / 50%)'
        : '0 6px 14px rgb(15 23 42 / 20%)',
    '--ms-stage-pill-bg': isDarkMode.value ? 'rgb(15 23 42 / 64%)' : 'rgb(255 255 255 / 82%)',
    '--ms-stage-pill-text': isDarkMode.value ? '#f1f5f9' : '#475569',
    '--ms-stage-pill-border': isDarkMode.value ? 'rgb(255 255 255 / 14%)' : 'rgb(15 23 42 / 8%)',
    '--ms-price-bg': isDarkMode.value ? 'rgb(212 175 55 / 14%)' : '#fff9e8',
    '--ms-price-border': isDarkMode.value ? 'rgb(240 196 84 / 28%)' : 'rgb(212 162 42 / 30%)',
    '--ms-price-text': isDarkMode.value ? '#f0c454' : '#9a6700'
}))

// ==================== 视图切换与展示开关 ====================
const mythicShopStore = useMythicShopStore()
const viewMode = computed<MythicShopViewMode>({
    get: () => mythicShopStore.viewMode,
    set: (val) => mythicShopStore.setViewMode(val)
})
const showChromaBg = computed<boolean>({
    get: () => mythicShopStore.showChromaBg ?? true,
    set: (val) => mythicShopStore.setShowChromaBg(val)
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
    categoryTypeCounts,
    totalItemCount,
    orderedGroupedProducts,
    groupTimeInfo,
    groupTimeConsistency,
    sortRuleDescription,
    forceTimeUpdate,
    loadShopData,
    selectAllCategories,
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
const getActionMenu = (item: Item, groupName: string): MenuProps => ({
    items: getFilteredActions(item, groupName).map((action) => ({
        key: action.key,
        icon: action.icon ? () => h(IconFont, { type: action.icon }) : undefined,
        label: h('span', { style: { fontWeight: 'bold' } }, action.label(item.shopItemName))
    })),
    onClick: ({ key }) => {
        handleAction(String(key), item, groupName)
    }
})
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

const getFilterTypeLabel = (type: string): string => {
    if (type === 'CHROMAS') return '炫彩'
    if (type === 'WARD_SKIN') return '守卫'
    return getCategoryTypeName(type)
}

const toggleCategoryType = (type: string, checked: boolean) => {
    if (checked) {
        const next = selectedCategoryTypes.value.includes(type)
            ? selectedCategoryTypes.value
            : [...selectedCategoryTypes.value, type]
        // 若所有具体分类都被手动勾选，自动归零回"全部"
        selectedCategoryTypes.value = next.length >= availableCategoryTypes.value.length ? [] : next
    } else {
        selectedCategoryTypes.value = selectedCategoryTypes.value.filter((t) => t !== type)
    }
}

const resetFilters = () => {
    searchQuery.value = ''
    selectedCategoryTypes.value = []
}

// ==================== 稳定索引 ====================
const getOriginalItemIndex = (groupName: string, item: Item, fallbackIdx: number): number => {
    const rawList = groupedProducts.value[groupName]
    if (!rawList) return fallbackIdx
    const idx = rawList.findIndex((raw) => raw.instanceId === item.instanceId)
    return idx >= 0 ? idx : fallbackIdx
}

const getChromaCacheKey = (groupName: string, item: Item, fallbackIdx: number): string =>
    `${groupName}-${getOriginalItemIndex(groupName, item, fallbackIdx)}`

const getCardTimeText = (endTime: string): string => {
    // eslint-disable-next-line no-void
    void forceTimeUpdate.value
    return formatLcuDuration(endTime, false)
}

// ==================== 事件处理 ====================
const handleHoverStatistics = (visible: boolean, item: Item) => {
    if (visible) fetchItemStatistics(item)
}

const handleItemInfoPopover = (visible: boolean, item: Item) => {
    if (visible) fetchItemInfo(item)
}

const handlePreview = (url: string, item: Item) => {
    const chromasInfo = tencentChromasInfo.value[item.itemId]
    imagePreview.show(url, item, chromasInfo)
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
                <a-segmented
                    v-model:value="viewMode"
                    class="view-segmented"
                    :block="isMobile"
                    :options="viewOptions"
                />
            </div>
        </header>

        <!-- 首次加载骨架屏（1:1 贴合真实双栏、工具栏、分组与商品卡片结构） -->
        <div v-if="loading && !shopDataRef" class="shop-content">
            <aside v-if="isDesktop" class="anchor-wrapper">
                <a-card size="small" class="anchor-card" variant="borderless">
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
                <a-card size="small" class="toolbar-card" variant="borderless">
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

                <a-card variant="borderless" class="section-card">
                    <template #title>
                        <div class="section-title-wrap">
                            <a-skeleton-input active size="small" class="skeleton-section-title" />
                            <a-skeleton-input active size="small" class="skeleton-section-timer" />
                        </div>
                    </template>

                    <div class="product-grid" :style="{ '--columns': gridColumns }">
                        <a-card
                            v-for="n in 8"
                            :key="n"
                            variant="outlined"
                            class="skeleton-product-card"
                            :styles="skeletonCardStyles"
                        >
                            <template #cover>
                                <div class="skeleton-cover">
                                    <a-skeleton-image active class="skeleton-cover-img" />
                                </div>
                            </template>

                            <div class="skeleton-card-body">
                                <a-skeleton-input active size="small" class="skeleton-card-title" />
                                <a-flex justify="space-between" align="center">
                                    <a-flex :gap="6" align="center">
                                        <a-skeleton-input
                                            active
                                            size="small"
                                            class="skeleton-card-price"
                                        />
                                        <a-skeleton-input
                                            active
                                            size="small"
                                            class="skeleton-card-tag"
                                        />
                                    </a-flex>
                                    <a-flex :gap="6" align="center">
                                        <a-skeleton-avatar active :size="20" shape="circle" />
                                        <a-skeleton-avatar active :size="20" shape="circle" />
                                    </a-flex>
                                </a-flex>
                            </div>
                        </a-card>
                    </div>
                </a-card>
            </main>
        </div>

        <div v-else-if="shopDataRef" class="shop-content">
            <!-- 左侧锚点导航（桌面端） -->
            <aside v-if="isDesktop && hasVisibleItems" class="anchor-wrapper">
                <a-card size="small" class="anchor-card" variant="borderless">
                    <a-anchor :items="anchorItemsWithCount" :target-offset="116" />
                </a-card>
            </aside>

            <!-- 主内容区 -->
            <main class="content-wrapper">
                <!-- 合并式紧凑工具栏（搜索 + 排序 + 类型胶囊筛选） -->
                <a-card size="small" class="toolbar-card" variant="borderless">
                    <div class="toolbar-top">
                        <a-input-search
                            v-model:value="searchQuery"
                            class="toolbar-search"
                            :size="isMobile ? 'small' : 'middle'"
                            placeholder="搜索皮肤、英雄或炫彩..."
                            allow-clear
                        />
                        <div class="toolbar-sort">
                            <span class="toolbar-count">共 {{ totalVisibleCount }} 件</span>
                            <div class="toolbar-switches">
                                <a-divider type="vertical" class="toolbar-divider" />
                                <a-tooltip title="为炫彩与守卫道具展示专属背景图">
                                    <span class="toolbar-label">背景图</span>
                                </a-tooltip>
                                <a-switch
                                    v-model:checked="showChromaBg"
                                    size="small"
                                    checked-children="开"
                                    un-checked-children="关"
                                />
                                <a-divider type="vertical" class="toolbar-divider" />
                                <span class="toolbar-label">智能排序</span>
                                <a-switch
                                    v-model:checked="isSortingEnabled"
                                    size="small"
                                    checked-children="开"
                                    un-checked-children="关"
                                />
                                <a-popover
                                    placement="bottomRight"
                                    :trigger="isMobile ? 'click' : 'hover'"
                                    :arrow="{ pointAtCenter: true }"
                                    :z-index="950"
                                    :styles="sortPopoverStyles"
                                >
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
                    </div>

                    <div class="toolbar-filters">
                        <span class="filter-label">分类</span>
                        <div class="filter-tags">
                            <a-checkable-tag
                                class="filter-chip"
                                :checked="isAllSelected"
                                @change="selectAllCategories"
                            >
                                <span>全部</span>
                                <span class="filter-chip-count">{{ totalItemCount }}</span>
                            </a-checkable-tag>
                            <a-checkable-tag
                                v-for="type in availableCategoryTypes"
                                :key="type"
                                class="filter-chip"
                                :checked="selectedCategoryTypes.includes(type)"
                                @change="(checked: boolean) => toggleCategoryType(type, checked)"
                            >
                                <span>{{ getFilterTypeLabel(type) }}</span>
                                <span class="filter-chip-count">
                                    {{ categoryTypeCounts[type] || 0 }}
                                </span>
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
                <a-card v-if="!hasVisibleItems" class="empty-card" variant="borderless">
                    <a-empty description="没有找到符合条件的神话商店道具">
                        <a-button type="primary" @click="resetFilters">重置搜索与筛选</a-button>
                    </a-empty>
                </a-card>

                <!-- 商品分组 -->
                <a-card
                    v-for="(items, groupName) in displayGroupedProducts"
                    :id="getCategoryAnchorId(groupName as string)"
                    :key="groupName"
                    variant="borderless"
                    class="section-card"
                >
                    <template #title>
                        <div class="section-title-wrap">
                            <span class="section-title-text">
                                {{ getCategoryName(groupName as string) }}
                            </span>
                            <span
                                v-if="groupTimeInfo[groupName] && groupTimeConsistency[groupName]"
                                class="section-timer-meta"
                            >
                                <clock-circle-outlined class="section-timer-icon" />
                                <span>
                                    剩余 {{ groupTimeInfo[groupName].timeUntilRefresh }} ·
                                    {{ formatDate(groupTimeInfo[groupName].endTime) }} 刷新
                                </span>
                            </span>
                        </div>
                    </template>

                    <!-- 商品网格 -->
                    <div class="product-grid" :style="{ '--columns': gridColumns }">
                        <MythicShopCard
                            v-for="(item, itemIndex) in items"
                            :key="item.instanceId"
                            :item="item"
                            :show-item-timer="!groupTimeConsistency[groupName]"
                            :show-chroma-bg="showChromaBg"
                            :is-mobile="isMobile"
                            :time-text="getCardTimeText(item.endTime)"
                            :tencent-chromas-info="tencentChromasInfo[item.itemId]"
                            :tencent-chromas-loading="tencentChromasLoading[item.itemId]"
                            :chroma-colors="
                                chromaColors[
                                    getChromaCacheKey(groupName as string, item, itemIndex)
                                ]
                            "
                            :chroma-loading="
                                chromaLoading[
                                    getChromaCacheKey(groupName as string, item, itemIndex)
                                ]
                            "
                            :item-statistics="itemStatistics[item.instanceId]"
                            :item-statistics-loading="itemStatisticsLoading[item.instanceId]"
                            :last-purchase-time="getLastPurchaseTime(item.instanceId)"
                            :item-info="itemInfos[item.instanceId]"
                            :item-info-loading="itemInfoLoading[item.instanceId]"
                            :has-same-series-chromas="hasSameSeriesChromas(item)"
                            :preview-visible="imagePreview.visible.value"
                            :action-menu="getActionMenu(item, groupName as string)"
                            :set-img-visible="imagePreview.setVisible"
                            @preview="(url: string) => handlePreview(url, item)"
                            @image-load="
                                onImageLoad(
                                    item,
                                    groupName as string,
                                    getOriginalItemIndex(groupName as string, item, itemIndex)
                                )
                            "
                            @hover-statistics="(v: boolean) => handleHoverStatistics(v, item)"
                            @info-popover-change="(v: boolean) => handleItemInfoPopover(v, item)"
                            @preview-series-chroma="(url: string) => imagePreview.show(url)"
                        />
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
            open: imagePreview.visible.value,
            onOpenChange: imagePreview.setVisible
        }"
    />

    <!-- Ant Design Vue 4 回到顶部 -->
    <FloatBackTop :visibility-height="200" />
</template>

<style lang="scss" scoped>
.mythic-shop {
    --ms-card-body-padding: 12px 14px;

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

.view-segmented {
    background: var(--ms-fill-secondary);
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
    width: 180px;

    :deep(.ant-skeleton-input) {
        width: 180px;
        min-width: 0;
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

.skeleton-product-card {
    overflow: hidden;
    border-radius: var(--ms-radius-lg);
}

.skeleton-card-body {
    display: flex;
    flex-direction: column;
    gap: 10px;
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
    width: 64px;

    :deep(.ant-skeleton-input) {
        width: 64px;
        min-width: 0;
        height: 22px;
        border-radius: 999px;
    }
}

.skeleton-card-tag {
    width: 42px;

    :deep(.ant-skeleton-input) {
        width: 42px;
        min-width: 0;
        height: 20px;
        border-radius: 6px;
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

.toolbar-switches {
    display: inline-flex;
    gap: 6px;
    align-items: center;
}

.toolbar-divider {
    margin: 0 2px;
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
    gap: 8px;
    align-items: center;
}

.filter-chip {
    display: inline-flex;
    gap: 4px;
    align-items: center;
    margin: 0;
    padding: 2px 10px;
    color: var(--ms-text-secondary);
    font-size: 12px;
    line-height: 20px;
    background: var(--ms-fill-alter);
    border: 1px solid transparent;
    border-radius: 999px;
    transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease;

    &:hover {
        color: var(--ms-text);
        background: var(--ms-fill-secondary);
    }

    &.ant-tag-checkable-checked {
        color: var(--ms-primary-text);
        font-weight: 500;
        background: var(--ms-primary-bg);
        border-color: var(--ms-primary-border);

        &:hover {
            color: var(--ms-primary-text);
            background: var(--ms-primary-bg);
        }
    }
}

.filter-chip-count {
    margin-left: 4px;
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    opacity: 0.72;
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
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    align-items: baseline;
}

.section-title-text {
    color: var(--ms-text);
    font-weight: 600;
    font-size: 16px;
    line-height: 22px;
}

.section-timer-meta {
    display: inline-flex;
    gap: 5px;
    align-items: center;
    color: var(--ms-text-tertiary);
    font-weight: 400;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    line-height: 18px;
}

.section-timer-icon {
    font-size: 12px;
}

/* 商品网格 */
.product-grid {
    display: grid;
    grid-template-columns: repeat(var(--columns, 4), minmax(0, 1fr));
    gap: 16px;
}

.sort-rule-content {
    max-width: min(300px, calc(100vw - 48px));
    font-size: 12px;

    .sort-rule-title {
        margin-bottom: 6px;
        font-weight: 600;
    }
}

/* 响应式 */
@media (max-width: 767px) {
    .mythic-shop {
        --ms-card-body-padding: 8px 10px;

        padding: 10px 10px 24px;
    }

    .shop-header {
        flex-direction: column;
        gap: 10px;
        align-items: stretch;
        margin-bottom: 10px;
        padding-bottom: 0;
        border-bottom: none;
    }

    .header-left {
        gap: 4px 8px;
        align-items: center;
        justify-content: space-between;
        width: 100%;
    }

    .update-time {
        font-size: 11px;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
    }

    .header-right {
        width: 100%;
    }

    .clickable-header {
        font-size: 17px;

        .logo {
            width: 20px;
            height: 20px;
        }
    }

    .toolbar-card {
        position: sticky;
        top: 6px;
        z-index: 50;
        margin-bottom: 12px;
        box-shadow: var(--ms-card-hover-shadow);

        :deep(.ant-card-body) {
            padding: 8px 10px;
        }
    }

    .toolbar-top {
        gap: 6px;
    }

    .toolbar-search,
    .skeleton-search {
        width: 100%;
    }

    .toolbar-sort {
        gap: 6px 8px;
        justify-content: space-between;
        width: 100%;
    }

    .toolbar-switches {
        gap: 5px;
    }

    .toolbar-divider:first-child {
        display: none;
    }

    .toolbar-label {
        font-size: 12px;
    }

    .toolbar-filters {
        flex-wrap: nowrap;
        gap: 6px;
        margin-top: 6px;
        padding-top: 6px;
    }

    .filter-label {
        display: none;
    }

    .filter-tags {
        flex-wrap: nowrap;
        gap: 6px;
        overflow-x: auto;
        scrollbar-width: none;
        -webkit-overflow-scrolling: touch;

        &::-webkit-scrollbar {
            display: none;
        }
    }

    .filter-chip {
        flex-shrink: 0;
        padding: 1px 9px;
    }

    .product-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 10px;
    }

    .section-card {
        margin-bottom: 12px;
        scroll-margin-top: 116px;

        :deep(.ant-card-head) {
            min-height: auto;
            padding: 10px 12px;
        }

        :deep(.ant-card-head-wrapper) {
            flex-wrap: wrap;
            gap: 4px 8px;
        }

        :deep(.ant-card-head-title) {
            padding: 0;
        }

        :deep(.ant-card-body) {
            padding: 10px;
        }
    }

    .section-title-wrap {
        flex-direction: column;
        gap: 2px;
    }

    .section-title-text {
        font-size: 15px;
        line-height: 20px;
    }

    .section-timer-meta {
        font-size: 11px;
        line-height: 16px;
    }
}

@media (max-width: 480px) {
    .product-grid {
        gap: 8px;
    }
}
</style>
