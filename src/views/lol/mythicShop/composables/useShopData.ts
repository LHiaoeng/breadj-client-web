import { computed, ref } from 'vue'
import { message } from 'antdv-next'
import dayjs from 'dayjs'
import { getMythicShopV2 } from '@/api/lol/mythicShop'
import useMythicShopStore from '@/store/modules/MythicShopStore'
import {
    getCategoryTypeName,
    getGroupEndTime,
    getTimeUntilRefresh,
    isGroupTimeConsistent,
    sortItems
} from '../helpers'
import { CATEGORY_TYPE_SORT_ORDER, MYTHIC_SHOP_GROUP_ORDER } from '../constants'
import type { Item } from '../types'
import { useMythicShopData } from './useMythicShopData'

/**
 * 神话商店数据管理 composable
 * 负责数据获取、筛选、排序、分组逻辑
 */
// eslint-disable-next-line import/prefer-default-export
export function useShopData() {
    const loading = ref(false)
    const updateTime = ref('')
    const mythicShopStore = useMythicShopStore()

    // 使用统一的数据处理 hook
    const { shopData, groupedProducts, processShopData } = useMythicShopData()

    // 排序状态（持久化）
    const isSortingEnabled = computed({
        get: () => mythicShopStore.isSortingEnabled,
        set: (value) => mythicShopStore.setIsSortingEnabled(value)
    })

    // 筛选状态
    const selectedCategoryTypes = ref<string[]>([])

    // 从数据中提取所有可用的商品类型及对应数量
    const categoryTypeCounts = computed<Record<string, number>>(() => {
        const counts: Record<string, number> = {}
        if (groupedProducts.value) {
            Object.values(groupedProducts.value).forEach((items) => {
                items.forEach((item) => {
                    const key = item.isChromas === '1' ? 'CHROMAS' : item.categoryType
                    counts[key] = (counts[key] || 0) + 1
                })
            })
        }
        return counts
    })

    const totalItemCount = computed<number>(() =>
        Object.values(categoryTypeCounts.value).reduce((sum, count) => sum + count, 0)
    )

    const availableCategoryTypes = computed<string[]>(() => {
        const types = Object.keys(categoryTypeCounts.value)

        // 按预设顺序排序
        const sortOrderMap = new Map(CATEGORY_TYPE_SORT_ORDER.map((type, i) => [type, i]))
        // 炫彩紧跟皮肤后面
        const skinIndex = sortOrderMap.get('CHAMPION_SKIN') ?? CATEGORY_TYPE_SORT_ORDER.length
        sortOrderMap.set('CHROMAS', skinIndex + 0.5)

        return types.sort(
            (a, b) => (sortOrderMap.get(a) ?? Infinity) - (sortOrderMap.get(b) ?? Infinity)
        )
    })

    // 筛选后的商品分组（selectedCategoryTypes 为空表示"全部"）
    const filteredGroupedProducts = computed<Record<string, Item[]>>(() => {
        if (selectedCategoryTypes.value.length === 0) {
            return groupedProducts.value
        }

        const result: Record<string, Item[]> = {}

        Object.entries(groupedProducts.value).forEach(([groupName, items]) => {
            const filtered = items.filter((item) => {
                if (item.isChromas === '1') return selectedCategoryTypes.value.includes('CHROMAS')
                return selectedCategoryTypes.value.includes(item.categoryType)
            })
            if (filtered.length > 0) result[groupName] = filtered
        })

        return result
    })

    // 排序后的商品分组
    const sortedGroupedProducts = computed<Record<string, Item[]>>(() => {
        if (!isSortingEnabled.value) return filteredGroupedProducts.value

        const result: Record<string, Item[]> = {}
        Object.entries(filteredGroupedProducts.value).forEach(([groupName, items]) => {
            result[groupName] = sortItems(items)
        })
        return result
    })

    // 按配置顺序排列的最终商品分组
    const orderedGroupedProducts = computed<Record<string, Item[]>>(() => {
        const ordered: Record<string, Item[]> = {}

        // 先按预设顺序添加
        MYTHIC_SHOP_GROUP_ORDER.forEach((groupKey) => {
            if (sortedGroupedProducts.value[groupKey]) {
                ordered[groupKey] = sortedGroupedProducts.value[groupKey]
            }
        })

        // 再添加剩余分组
        Object.entries(sortedGroupedProducts.value).forEach(([groupName, items]) => {
            if (!ordered[groupName]) ordered[groupName] = items
        })

        return ordered
    })

    // 分组时间信息
    const forceTimeUpdate = ref(false)

    const groupTimeInfo = computed(() => {
        // 依赖 forceTimeUpdate 强制重新计算
        // eslint-disable-next-line no-void
        void forceTimeUpdate.value

        const info: Record<string, { endTime: string; timeUntilRefresh: string }> = {}
        Object.entries(filteredGroupedProducts.value).forEach(([groupName, items]) => {
            const endTime = getGroupEndTime(items)
            info[groupName] = {
                endTime,
                timeUntilRefresh: getTimeUntilRefresh(endTime)
            }
        })
        return info
    })

    const groupTimeConsistency = computed(() => {
        const result: Record<string, boolean> = {}
        Object.entries(filteredGroupedProducts.value).forEach(([groupName, items]) => {
            result[groupName] = isGroupTimeConsistent(items)
        })
        return result
    })

    // 排序规则说明
    const sortRuleDescription = computed<string[]>(() => {
        const typeNames = CATEGORY_TYPE_SORT_ORDER.map((type) => getCategoryTypeName(type)).join(
            '→'
        )
        return [
            `1. 按商品类型排序（${typeNames}）`,
            '2. 按截止时间升序排序（临近过期在前）',
            '3. 按价格降序排序（高价在前）'
        ]
    })

    // 加载数据
    const loadShopData = async () => {
        try {
            loading.value = true
            const response = await getMythicShopV2()

            if (response.code === 200 && response.data) {
                processShopData(response.data)

                if (response.data.updateTime) {
                    updateTime.value = dayjs
                        .unix(response.data.updateTime)
                        .format('YYYY-MM-DD HH:mm')
                }

                // 默认空数组表示"全部"
                selectedCategoryTypes.value = []
            } else {
                message.error('获取神话商店数据失败')
            }
        } catch (error) {
            // eslint-disable-next-line no-console
            console.error('获取神话商店数据时发生错误', error)
            message.error('获取神话商店数据时发生错误')
        } finally {
            loading.value = false
        }
    }

    // 筛选操作：点击"全部"重置为空数组
    const selectAllCategories = () => {
        selectedCategoryTypes.value = []
    }

    const isAllSelected = computed(() => selectedCategoryTypes.value.length === 0)

    return {
        loading,
        updateTime,
        shopData,
        groupedProducts,
        isSortingEnabled,
        selectedCategoryTypes,
        availableCategoryTypes,
        categoryTypeCounts,
        totalItemCount,
        filteredGroupedProducts,
        orderedGroupedProducts,
        groupTimeInfo,
        groupTimeConsistency,
        sortRuleDescription,
        forceTimeUpdate,
        loadShopData,
        selectAllCategories,
        isAllSelected
    }
}
