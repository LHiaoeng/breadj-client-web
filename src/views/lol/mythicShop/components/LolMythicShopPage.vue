<script setup lang="ts">
import { ref, onMounted, computed, nextTick, onUnmounted } from 'vue'
import { getMythicShop } from '@/api/lol/mythicShop'
import { message } from 'ant-design-vue'
import { ShoppingCartOutlined } from '@ant-design/icons-vue'
import {
    useMythicShopData,
    getCategoryName,
    getCategoryAnchorId,
    formatDate,
    getMythicEssenceCost,
    getGroupEndTime,
    getTimeUntilRefresh,
    isGroupTimeConsistent
} from '@/utils/mythicShopUtils'
import type { AnchorProps } from 'ant-design-vue'

const loading = ref(false)

// 使用统一的数据处理hook
const { shopData, groupedProducts, processShopData } = useMythicShopData()

// 锚点数据
const anchorItems = computed<AnchorProps['items']>(() => {
    if (!groupedProducts.value) return []

    return Object.keys(groupedProducts.value).map((groupName) => ({
        key: groupName,
        href: `#${getCategoryAnchorId(groupName)}`,
        title: getCategoryName(groupName)
    }))
})

// 滚动到指定锚点
const scrollToAnchor = (hash: string) => {
    const targetElement = document.querySelector(hash)
    targetElement.scrollIntoView(true)
}

// 处理URL中的锚点
const handleAnchorFromUrl = () => {
    const { hash } = window.location
    if (hash) {
        scrollToAnchor(hash)
    }
}

const loadShopData = async () => {
    try {
        loading.value = true
        const response = await getMythicShop()

        if (response.code === 200 && response.data) {
            // 使用统一的数据处理函数
            processShopData(response.data.body)

            // 等待DOM更新后处理锚点定位
            await nextTick()
            handleAnchorFromUrl()
        } else {
            message.error('获取神话商店数据失败')
        }
    } catch (error) {
        message.error('获取神话商店数据时发生错误')
        console.error('Error loading shop data:', error)
    } finally {
        loading.value = false
    }
}

// 计算每个分组的截止时间和下次刷新时间信息
const groupTimeInfo = computed(() => {
    const info: Record<string, { endTime: string; timeUntilRefresh: string }> = {}

    if (!groupedProducts.value) return info

    Object.keys(groupedProducts.value).forEach((groupName) => {
        const entries = groupedProducts.value[groupName]
        const endTime = getGroupEndTime(entries)
        const timeUntilRefresh = getTimeUntilRefresh(endTime)

        info[groupName] = {
            endTime,
            timeUntilRefresh
        }
    })

    return info
})

// 检查每个分组的时间是否一致
const groupTimeConsistency = computed(() => {
    const consistency: Record<string, boolean> = {}

    if (!groupedProducts.value) return consistency

    Object.keys(groupedProducts.value).forEach((groupName) => {
        const entries = groupedProducts.value[groupName]
        consistency[groupName] = isGroupTimeConsistent(entries)
    })

    return consistency
})

onMounted(() => {
    loadShopData()
})
</script>

<template>
    <div class="mythic-shop">
        <div class="shop-header">
            <h1>
                <shopping-cart-outlined class="title-icon" />
                英雄联盟神话商店
            </h1>
            <p class="subtitle">查看最新的神话商店商品和价格</p>
        </div>

        <a-spin :spinning="loading" size="large">
            <div v-if="shopData" class="shop-content">
                <!-- 左侧锚点导航 -->
                <div class="anchor-wrapper">
                    <a-anchor :items="anchorItems" class="category-anchor" />
                </div>

                <!-- 右侧内容区域 -->
                <div class="content-wrapper">
                    <div
                        v-for="(entries, groupName) in groupedProducts"
                        :id="getCategoryAnchorId(groupName)"
                        :key="groupName"
                        class="product-section"
                    >
                        <h2 class="section-title">
                            {{ getCategoryName(groupName) }}
                            <span class="item-count">({{ entries.length }} 件商品)</span>
                        </h2>

                        <!-- 显示截止时间和下次刷新时间（时间一致时在分组标题下统一显示） -->
                        <div
                            class="section-time-info"
                            v-if="groupTimeInfo[groupName] && groupTimeConsistency[groupName]"
                        >
                            <div class="time-item">
                                <span class="time-label">距离下次刷新：</span>
                                <span class="time-value"
                                    >剩余{{ groupTimeInfo[groupName].timeUntilRefresh }}</span
                                >
                            </div>
                            <div class="time-item">
                                <span class="time-label">截止时间：</span>
                                <span class="time-value">{{
                                    formatDate(groupTimeInfo[groupName].endTime)
                                }}</span>
                            </div>
                        </div>

                        <div class="product-grid">
                            <div
                                v-for="(entry, entryIndex) in entries"
                                :key="entryIndex"
                                class="product-card"
                            >
                                <div class="product-image">
                                    <img
                                        :src="
                                            entry.purchaseUnits[0]?.fulfillment?.assetsUrl ||
                                            '/placeholder.jpg'
                                        "
                                        :alt="entry.purchaseUnits[0]?.fulfillment?.name"
                                        loading="lazy"
                                    />
                                    <!-- 显示截止时间和下次刷新时间（时间不一致时在商品右上角显示） -->
                                    <div
                                        class="product-time-info"
                                        v-if="!groupTimeConsistency[groupName]"
                                    >
                                        <span class="time-value"
                                            >剩余{{ getTimeUntilRefresh(entry.endTime) }}</span
                                        >
                                    </div>
                                </div>

                                <div class="product-info">
                                    <h3 class="product-name">
                                        {{ entry.purchaseUnits[0]?.fulfillment?.name }}
                                    </h3>

                                    <div class="product-fulfillments">
                                        <div
                                            v-for="(purchaseUnit, unitIndex) in entry.purchaseUnits"
                                            :key="unitIndex"
                                            class="fulfillment-item"
                                        >
                                            <div class="fulfillment-info">
                                                <div class="fulfillment-name">
                                                    {{ purchaseUnit.fulfillment.name }}
                                                </div>
                                            </div>

                                            <div class="price-info">
                                                <img
                                                    src="https://communitydragon.buguoguo.cn/pbe/plugins/rcp-fe-lol-static-assets/global/default/images/currency/icons/mythic.svg"
                                                    alt="Mythic Essence"
                                                    class="currency-icon"
                                                />
                                                <span class="price">
                                                    {{ getMythicEssenceCost(purchaseUnit) }}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </a-spin>
    </div>
</template>

<style lang="scss" scoped>
.mythic-shop {
    padding: 20px;
    max-width: 1200px;
    margin: 0 auto;
    min-height: 100%;

    .shop-header {
        text-align: center;
        margin-bottom: 30px;

        h1 {
            font-size: 2.5rem;
            margin-bottom: 10px;
            color: #d4af37;

            .title-icon {
                margin-right: 10px;
            }
        }

        .subtitle {
            font-size: 1.1rem;
            color: #666;
        }
    }

    .shop-content {
        display: flex;
        gap: 20px;
        margin-bottom: 40px;

        .anchor-wrapper {
            flex: 0 0 200px;

            .category-anchor {
                background: #fff;
                padding: 15px;
                border-radius: 8px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                position: sticky;
                top: 20px;
            }
        }

        .content-wrapper {
            flex: 1;

            .product-section {
                margin-bottom: 40px;

                .section-title {
                    font-size: 1.8rem;
                    margin-bottom: 20px;
                    padding-bottom: 10px;
                    border-bottom: 2px solid #d4af37;
                    color: #333;

                    .item-count {
                        font-size: 1rem;
                        color: #666;
                        margin-left: 10px;
                    }
                }

                .section-time-info {
                    display: flex;
                    gap: 20px;
                    margin-bottom: 20px;
                    padding: 10px 15px;
                    background-color: #f8f9fa;
                    border-radius: 6px;
                    font-size: 0.95rem;

                    .time-item {
                        display: flex;
                        align-items: center;

                        .time-label {
                            font-weight: bold;
                            color: #495057;
                            margin-right: 5px;
                        }

                        .time-value {
                            color: #6c757d;
                        }
                    }
                }

                .product-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
                    gap: 20px;

                    .product-card {
                        border: 1px solid #e0e0e0;
                        border-radius: 8px;
                        overflow: hidden;
                        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                        transition: transform 0.3s, box-shadow 0.3s;
                        background: #fff;

                        &:hover {
                            transform: translateY(-5px);
                            box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
                        }

                        .product-image {
                            height: 200px;
                            overflow: hidden;
                            position: relative;

                            img {
                                width: 100%;
                                height: 100%;
                                object-fit: cover;
                                transition: transform 0.3s;
                            }

                            &:hover img {
                                transform: scale(1.05);
                            }

                            .product-time-info {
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
                        }

                        .product-info {
                            padding: 16px;

                            .product-name {
                                font-size: 1.2rem;
                                margin-bottom: 15px;
                                color: #333;
                                min-height: 60px;
                                display: flex;
                                align-items: center;
                            }

                            .product-fulfillments {
                                margin-bottom: 15px;

                                .fulfillment-item {
                                    display: flex;
                                    justify-content: space-between;
                                    align-items: center;
                                    padding: 8px 0;
                                    border-bottom: 1px dashed #eee;

                                    &:last-child {
                                        border-bottom: none;
                                    }

                                    .fulfillment-info {
                                        .fulfillment-name {
                                            font-size: 0.95rem;
                                            color: #555;
                                        }
                                    }

                                    .price-info {
                                        display: flex;
                                        align-items: center;
                                        font-weight: bold;
                                        color: #d4af37;

                                        .currency-icon {
                                            width: 18px;
                                            height: 18px;
                                            margin-right: 6px;
                                        }

                                        .price {
                                            font-size: 1.1rem;
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

// 明暗模式适配
:deep(.ant-spin) {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 300px;
}

// 暗色主题适配
[data-theme='dark'] .mythic-shop {
    .shop-header {
        .subtitle {
            color: #aaa;
        }
    }

    .shop-content {
        .anchor-wrapper {
            .category-anchor {
                background: #1f1f1f;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
            }
        }

        .content-wrapper {
            .product-section {
                .section-title {
                    color: #fff;
                    border-bottom-color: #d4af37;

                    .item-count {
                        color: #aaa;
                    }
                }

                .section-time-info {
                    background-color: #1f1f1f;

                    .time-item {
                        .time-label {
                            color: #ddd;
                        }

                        .time-value {
                            color: #aaa;
                        }
                    }
                }

                .product-grid {
                    .product-card {
                        border-color: #424242;
                        background: #1f1f1f;
                        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);

                        &:hover {
                            box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
                        }

                        .product-info {
                            .product-name {
                                color: #fff;
                            }

                            .product-fulfillments {
                                .fulfillment-item {
                                    border-bottom-color: #424242;

                                    .fulfillment-info {
                                        .fulfillment-name {
                                            color: #ddd;
                                        }
                                    }

                                    .price-info {
                                        color: #d4af37;
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

// 紧凑模式样式适配
:deep(.ant-btn-sm) {
    font-size: 12px;
    padding: 4px 8px;
    height: 24px;
}

@media (max-width: 768px) {
    .mythic-shop {
        padding: 10px;

        .shop-content {
            flex-direction: column;

            .anchor-wrapper {
                flex: 0 0 auto;
                margin-bottom: 20px;

                .category-anchor {
                    position: static;
                }
            }
        }

        .product-grid {
            grid-template-columns: 1fr !important;
        }
    }
}
</style>
