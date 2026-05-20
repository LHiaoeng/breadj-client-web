<script setup lang="ts">
import { h, nextTick, onMounted, ref } from 'vue'
import {
    BarChartOutlined,
    ExclamationCircleOutlined,
    EyeOutlined,
    MoreOutlined,
    QuestionCircleOutlined,
    RedoOutlined
} from '@ant-design/icons-vue'
import { projectSlogan, projectTitle } from '@/config'
import LogoSvg from '@/components/common/LogoSvg.vue'
import ChromaColorCircle from '@/components/common/ChromaColorCircle.vue'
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
    useResponsive,
    useShopData
} from '../composables'

// ==================== Composables ====================
const { isMobile, columns } = useResponsive()
const shopData = useShopData()
const {
    loading,
    updateTime,
    shopData: shopDataRef,
    groupedProducts,
    isSortingEnabled,
    selectedCategoryTypes,
    availableCategoryTypes,
    filteredGroupedProducts,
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
const { scrollContainer, targetOffset, anchorItems, handleAnchorFromUrl } =
    useAnchorNavigation(filteredGroupedProducts)

// ==================== 图片/视频相关 ====================
const productImages = ref<Record<string, HTMLElement>>({})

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

const handlePreview = (groupName: string, itemIndex: number, item: Item) => {
    const el = productImages.value[`${groupName}-${itemIndex}`]
    const chromasInfo = tencentChromasInfo.value[item.itemId]
    if (el) {
        imagePreview.show((el as HTMLImageElement).src, item, chromasInfo)
    } else {
        imagePreview.show(item.assetsUrl || item.bakAssetsUrl, item, chromasInfo)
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
    <div class="mythic-shop">
        <!-- 页头 -->
        <header class="shop-header">
            <h1 @click="$router.push('/')" class="clickable-header">
                <LogoSvg class="logo" :title="`${projectTitle} - ${projectSlogan}`" />
                英雄联盟神话商店
            </h1>
            <p v-if="updateTime" class="update-time">数据更新时间: {{ updateTime }}</p>
        </header>

        <a-spin :spinning="loading" size="large" />

        <div v-if="shopDataRef" class="shop-content">
            <!-- 左侧锚点导航（仅PC端） -->
            <aside v-if="!isMobile" class="anchor-wrapper">
                <a-card class="anchor-card">
                    <a-anchor
                        :items="anchorItems"
                        :targetOffset="targetOffset"
                        :get-container="() => scrollContainer"
                    />
                </a-card>
            </aside>

            <!-- 主内容区 -->
            <main class="content-wrapper">
                <!-- 排序控制 -->
                <a-card class="control-card">
                    <a-flex gap="small" align="center">
                        <span>商品排序</span>
                        <a-switch
                            v-model:checked="isSortingEnabled"
                            checked-children="开"
                            un-checked-children="关"
                        />
                        <span :class="isSortingEnabled ? 'text-primary' : 'text-muted'">
                            {{ isSortingEnabled ? '已启用排序' : '未启用排序' }}
                        </span>
                        <a-popover placement="bottom" trigger="hover">
                            <template #content>
                                <div class="sort-rule-content">
                                    <div class="sort-rule-title">排序规则：</div>
                                    <div v-for="(rule, i) in sortRuleDescription" :key="i">
                                        {{ rule }}
                                    </div>
                                </div>
                            </template>
                            <question-circle-outlined class="text-primary" />
                        </a-popover>
                    </a-flex>
                </a-card>

                <!-- 筛选控制 -->
                <a-card class="control-card">
                    <a-flex gap="small" align="center" wrap="wrap">
                        <span class="filter-title">商品筛选</span>
                        <a-button
                            :icon="h(RedoOutlined)"
                            size="small"
                            title="重置筛选"
                            @click="selectedCategoryTypes = [...availableCategoryTypes]"
                        />
                        <a-button size="small" @click="toggleSelectAll">
                            {{ isAllSelected ? '取消全选' : '全选' }}
                        </a-button>
                        <a-checkbox-group v-model:value="selectedCategoryTypes">
                            <a-checkbox
                                v-for="type in availableCategoryTypes"
                                :key="type"
                                :value="type"
                            >
                                {{ type === 'CHROMAS' ? '炫彩' : getCategoryTypeName(type) }}
                            </a-checkbox>
                        </a-checkbox-group>
                    </a-flex>
                </a-card>

                <!-- 商品分组 -->
                <a-card
                    v-for="(items, groupName) in orderedGroupedProducts"
                    :id="getCategoryAnchorId(groupName as string)"
                    :key="groupName"
                    :title="getCategoryName(groupName as string)"
                    class="section-card"
                >
                    <template #extra>{{ items.length }} 件商品</template>

                    <!-- 分组统一时间信息 -->
                    <a-alert
                        v-if="groupTimeInfo[groupName] && groupTimeConsistency[groupName]"
                        type="info"
                        show-icon
                        class="section-time-alert"
                    >
                        <template #message>
                            <span>
                                距离下次刷新：剩余{{
                                    groupTimeInfo[groupName].timeUntilRefresh
                                }}
                                &nbsp;|&nbsp; 截止时间：{{
                                    formatDate(groupTimeInfo[groupName].endTime)
                                }}
                            </span>
                        </template>
                    </a-alert>

                    <!-- 商品网格 -->
                    <div class="product-grid" :style="{ '--columns': columns }">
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
                                        :ref="(el) => { if (el) productImages[`${groupName}-${itemIndex}`] = el as HTMLElement }"
                                        :src="getVideoWallpaperUrl(item)"
                                        @click="imagePreview.show(getVideoImgUrl(item))"
                                        autoplay
                                        muted
                                        loop
                                        playsinline
                                        class="product-media"
                                    />
                                    <!-- 静态图片 -->
                                    <img
                                        v-else
                                        :ref="(el) => { if (el) productImages[`${groupName}-${itemIndex}`] = el as HTMLElement }"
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
                                        @load="onImageLoad(item, groupName as string, itemIndex)"
                                        @error="(e) => handleImageError(e, item)"
                                    />

                                    <!-- 单独的剩余时间（时间不一致时） -->
                                    <div v-if="!groupTimeConsistency[groupName]" class="time-badge">
                                        剩余{{ getTimeUntilRefresh(item.endTime) }}
                                    </div>

                                    <!-- 炫彩颜色圆圈 -->
                                    <ChromaColorCircle
                                        v-if="item.isChromas === '1'"
                                        :colors="chromaColors[`${groupName}-${itemIndex}`]"
                                        :loading="chromaLoading[`${groupName}-${itemIndex}`]"
                                    />
                                </div>
                            </template>

                            <!-- 操作按钮 -->
                            <template #actions>
                                <eye-outlined
                                    title="预览"
                                    @click="handlePreview(groupName as string, itemIndex, item)"
                                />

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
                                    <bar-chart-outlined title="统计" />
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
                                    <MoreOutlined />
                                    <template #overlay>
                                        <a-menu>
                                            <a-menu-item
                                                v-for="action in getFilteredActions(item, groupName as string)"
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

                            <!-- 商品信息 -->
                            <a-card-meta>
                                <template #description>
                                    <div class="product-name">
                                        <a-typography-title :level="5">
                                            {{ item.shopItemName }}
                                            <a-popover
                                                v-if="hasSameSeriesChromas(item)"
                                                placement="top"
                                                trigger="hover"
                                                title="同系列臻彩皮肤"
                                            >
                                                <template #content>
                                                    <a-space direction="vertical">
                                                        <a-typography-link
                                                            v-for="chroma in tencentChromasInfo[
                                                                item.itemId
                                                            ]?.sameSeriesTencentChromasList"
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
                                        </a-typography-title>
                                    </div>

                                    <!-- 价格 -->
                                    <div
                                        class="price-row"
                                        :title="item.finalDelta + item.currency.name"
                                    >
                                        <img
                                            :src="item.currency.iconUrl"
                                            :alt="item.currency.name"
                                            class="currency-icon"
                                        />
                                        <span class="price">{{ item.finalDelta }}</span>
                                    </div>

                                    <!-- 标签 -->
                                    <div class="tags-row">
                                        <a-tag
                                            v-for="(tag, i) in getItemTagConfig(
                                                item.categoryType,
                                                item.isChromas
                                            )"
                                            :key="i"
                                            :color="tag.color"
                                        >
                                            {{ tag.text }}
                                        </a-tag>
                                        <a-tag
                                            v-if="
                                                item.isChromas === '1' &&
                                                tencentChromasInfo[item.itemId]?.tencentChromas
                                            "
                                            color="purple"
                                        >
                                            臻彩
                                        </a-tag>
                                    </div>
                                </template>
                            </a-card-meta>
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

    <!-- 回到顶部 -->
    <a-back-top :visibilityHeight="200" :target="() => scrollContainer" />
</template>

<style lang="scss" scoped>
.mythic-shop {
    padding: 20px;
    max-width: 1200px;
    margin: 0 auto;
    min-height: 100%;

    :deep(.ant-spin) {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 300px;
    }
}

// ==================== 页头 ====================
.shop-header {
    text-align: center;
    margin-bottom: 30px;

    h1 {
        font-size: 2.5rem;
        margin-bottom: 10px;
        color: #d4af37;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;

        .logo {
            width: 1em;
            height: 1em;
        }
    }

    .update-time {
        font-size: 0.9rem;
        color: #888;
        margin-top: 5px;
    }
}

.clickable-header {
    cursor: pointer;
}

// ==================== 布局 ====================
.shop-content {
    display: flex;
    gap: 20px;
    margin-bottom: 40px;
}

.anchor-wrapper {
    flex: 0 0 200px;

    .anchor-card {
        border-radius: 8px;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        position: sticky;
        top: 20px;
    }
}

.content-wrapper {
    flex: 1;
    min-width: 0; // 防止 flex 子元素溢出
}

// ==================== 控制卡片 ====================
.control-card {
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    margin-bottom: 16px;

    .filter-title {
        font-weight: bold;
        white-space: nowrap;
    }
}

// ==================== 分组卡片 ====================
.section-card {
    margin-bottom: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.section-time-alert {
    margin-bottom: 16px;
}

// ==================== 商品网格（纯 CSS 响应式） ====================
.product-grid {
    display: grid;
    grid-template-columns: repeat(var(--columns, 4), 1fr);
    gap: 20px;
}

// ==================== 商品卡片 ====================
.product-card {
    border-radius: 8px;
    overflow: hidden;
    transition: transform 0.3s, box-shadow 0.3s;

    &:hover {
        transform: translateY(-5px);
        box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
    }

    :deep(.ant-card-cover) {
        height: 200px;
        overflow: hidden;
    }

    :deep(.ant-card-body) {
        padding: 16px;
    }
}

// ==================== 商品图片 ====================
.product-image {
    height: 200px;
    overflow: hidden;
    position: relative;

    .product-media {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: transform 0.3s;
    }

    &:hover .product-media {
        transform: scale(1.05);
    }

    // 炫彩、守卫皮肤、表情、图标使用 contain 模式
    &.contain-mode {
        background-color: rgba(0, 0, 0, 0.8);

        .product-media {
            object-fit: contain;
        }
    }

    // 召唤师图标圆形显示
    &.icon-mode {
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: rgba(0, 0, 0, 0.8);

        .product-media {
            width: 130px;
            height: 130px;
            object-fit: cover;
            border-radius: 50%;
            // 金色内框
            border: 2px solid #c8a652;
            // 蓝绿色经验条环 + 金色外框
            box-shadow: 0 0 0 4px #1f8e8e, 0 0 0 6px #c8a652;
        }
    }

    // 炫彩专用背景图
    &.chroma-bg {
        background: url('https://oss.breadj.com/lol/backgrounds/chroma_bg.png') center / cover
            no-repeat;

        .product-media {
            object-fit: contain;
        }
    }
}

// ==================== 时间徽章 ====================
.time-badge {
    position: absolute;
    top: 10px;
    right: 10px;
    background-color: rgba(0, 0, 0, 0.7);
    color: white;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 0.85rem;
    z-index: 1;
}

// ==================== 商品信息 ====================
.product-name {
    min-height: 56px;
}

.price-row {
    display: flex;
    align-items: center;
    margin-bottom: 8px;

    .currency-icon {
        width: 24px;
        height: 24px;
        margin-right: 2px;
    }

    .price {
        font-size: 1.4rem;
        font-weight: bold;
        color: #d4af37;
        line-height: 1;
    }
}

.tags-row {
    :deep(.ant-tag) {
        margin-right: 8px;
        font-size: 0.75rem;
        border-radius: 4px;
    }
}

// ==================== 辅助类 ====================
.text-primary {
    color: var(--primaryColor);
}

.text-muted {
    color: #ccc;
}

.series-icon {
    color: #ff4d4f;
    margin-left: 4px;
    cursor: pointer;
}

.sort-rule-content {
    font-size: 12px;
    max-width: 300px;

    .sort-rule-title {
        margin-bottom: 8px;
        font-weight: bold;
    }
}

.statistics-popover {
    min-width: 227px;
}

// ==================== 响应式适配 ====================
@media (max-width: 768px) {
    .mythic-shop {
        padding: 10px;
    }

    .shop-content {
        flex-direction: column;
    }

    .shop-header h1 {
        font-size: 1.5rem;
    }

    .product-grid {
        gap: 12px;
    }
}

@media (max-width: 1024px) and (min-width: 769px) {
    .anchor-wrapper {
        flex: 0 0 160px;
    }
}
</style>
