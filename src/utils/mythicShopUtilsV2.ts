import type { Ref } from 'vue'
import { ref } from 'vue'
import useDictStore from '@/store/modules/DictStore'

// 定义V2数据接口
interface Currency {
    name: string
    iconUrl: string
}

export interface Item {
    instanceId: string
    shopItemName: string
    isChromas: string
    assetsUrl: string
    categoryType: string
    currency: Currency
    delta: number
    discountPercent: number
    discountedDelta: number
    finalDelta: number
    endTime: string
}

interface CatalogInfo {
    key: string
    name: string
    anchorId: string
}

interface Catalog {
    catalog: CatalogInfo
    items: Item[]
}

export interface MythicShopDataV2 {
    catalogs: Catalog[]
    updateTime: number
}

// 神话商店分组配置常量 (V2版本)
export const MYTHIC_SHOP_GROUPS_V2 = {
    FEATURED: {
        key: 'MYTHIC_SHOPPE_FEATURED',
        name: '精选商品',
        anchorId: 'featured'
    },
    DAILY_ROTATION: {
        key: 'MYTHIC_SHOPPE_DAILY_ROTATION',
        name: '每日轮换',
        anchorId: 'daily'
    },
    WEEKLY_ROTATION: {
        key: 'MYTHIC_SHOPPE_WEEKLY_ROTATION',
        name: '每周轮换',
        anchorId: 'weekly'
    },
    BIWEEKLY_ROTATION: {
        key: 'MYTHIC_SHOPPE_BIWEEKLY_ROTATION',
        name: '每双周轮换',
        anchorId: 'biweekly'
    }
} as const

// 定义分组显示顺序，每日轮换放在最上面
export const MYTHIC_SHOP_GROUP_ORDER = [
    MYTHIC_SHOP_GROUPS_V2.DAILY_ROTATION.key,
    MYTHIC_SHOP_GROUPS_V2.FEATURED.key,
    MYTHIC_SHOP_GROUPS_V2.WEEKLY_ROTATION.key,
    MYTHIC_SHOP_GROUPS_V2.BIWEEKLY_ROTATION.key
]

// categoryType 排序顺序配置常量（预设排序）
export const CATEGORY_TYPE_SORT_ORDER = ['CHAMPION_SKIN', 'WARD_SKIN', 'SUMMONER_ICON', 'EMOTE']

// 从字典获取分类名称
export const getCategoryTypeName = (categoryType: string): string => {
    const dictStore = useDictStore()
    const categoryDict = dictStore.sysDictList.find((dict) => dict.dictCode === 'lol_category_type')

    if (categoryDict && categoryDict.dictItems) {
        const item = categoryDict.dictItems.find((dictItem) => dictItem.value === categoryType)
        if (item && item.name) {
            return item.name
        }
    }

    // 如果字典中没有找到，则返回原始值
    return categoryType
}

export const getCategoryNameV2 = (groupKey: string): string => {
    if (groupKey.includes(MYTHIC_SHOP_GROUPS_V2.FEATURED.key))
        return MYTHIC_SHOP_GROUPS_V2.FEATURED.name
    if (groupKey.includes(MYTHIC_SHOP_GROUPS_V2.DAILY_ROTATION.key))
        return MYTHIC_SHOP_GROUPS_V2.DAILY_ROTATION.name
    if (groupKey.includes(MYTHIC_SHOP_GROUPS_V2.WEEKLY_ROTATION.key))
        return MYTHIC_SHOP_GROUPS_V2.WEEKLY_ROTATION.name
    if (groupKey.includes(MYTHIC_SHOP_GROUPS_V2.BIWEEKLY_ROTATION.key))
        return MYTHIC_SHOP_GROUPS_V2.BIWEEKLY_ROTATION.name
    return groupKey
}

export const getCategoryAnchorIdV2 = (groupKey: string): string => {
    if (groupKey.includes(MYTHIC_SHOP_GROUPS_V2.FEATURED.key))
        return MYTHIC_SHOP_GROUPS_V2.FEATURED.anchorId
    if (groupKey.includes(MYTHIC_SHOP_GROUPS_V2.DAILY_ROTATION.key))
        return MYTHIC_SHOP_GROUPS_V2.DAILY_ROTATION.anchorId
    if (groupKey.includes(MYTHIC_SHOP_GROUPS_V2.WEEKLY_ROTATION.key))
        return MYTHIC_SHOP_GROUPS_V2.WEEKLY_ROTATION.anchorId
    if (groupKey.includes(MYTHIC_SHOP_GROUPS_V2.BIWEEKLY_ROTATION.key))
        return MYTHIC_SHOP_GROUPS_V2.BIWEEKLY_ROTATION.anchorId
    return groupKey
}

export const getMythicEssenceCostV2 = (item: Item): number => {
    return item.finalDelta
}

// 获取分组中最晚的截止时间 (V2版本)
export const getGroupEndTimeV2 = (items: Item[]): string => {
    if (!items || items.length === 0) return ''

    const endTimes = items.map((item) => new Date(item.endTime).getTime())
    const latestTime = Math.max(...endTimes)
    return new Date(latestTime).toISOString()
}

// 计算距离下次刷新的时间 (V2版本)
export const getTimeUntilRefreshV2 = (endTime: string): string => {
    if (!endTime) return ''

    const now = new Date().getTime()
    const end = new Date(endTime).getTime()
    const diffMs = end - now

    if (diffMs <= 0) return '已到期'

    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60))

    let result = ''
    if (diffDays > 0) {
        result += `${diffDays}天`
    }
    if (diffHours > 0) {
        result += `${diffHours}小时`
    }
    if (diffMinutes > 0) {
        result += `${diffMinutes}分`
    }

    return result || '少于1分钟'
}

// 检查分组内所有商品的截止时间是否一致 (V2版本)
export const isGroupTimeConsistentV2 = (items: Item[]): boolean => {
    if (!items || items.length <= 1) return true

    const endTimes = items.map((item) => item.endTime)
    const firstTime = endTimes[0]

    return endTimes.every((time) => time === firstTime)
}

export const formatDate = (dateString: string): string => {
    const date = new Date(dateString)
    return date.toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })
}

// 对商品进行排序的函数
export const sortItems = (
    items: Item[],
    sortOrder: string[] = CATEGORY_TYPE_SORT_ORDER
): Item[] => {
    return [...items].sort((a, b) => {
        // 1. 按 categoryType 排序（根据配置的顺序）
        const aIndex = sortOrder.indexOf(a.categoryType)
        const bIndex = sortOrder.indexOf(b.categoryType)
        const categoryTypeOrder =
            (aIndex === -1 ? sortOrder.length : aIndex) -
            (bIndex === -1 ? sortOrder.length : bIndex)
        if (categoryTypeOrder !== 0) return categoryTypeOrder

        // 2. 按 endTime 从小到大排序
        const aTime = new Date(a.endTime).getTime()
        const bTime = new Date(b.endTime).getTime()
        if (aTime !== bTime) return aTime - bTime

        // 3. 按 finalDelta 从大到小排序
        return b.finalDelta - a.finalDelta
    })
}

// 格式化神话商店数据用于新闻卡片展示
export const formatMythicShopDataForNewsCard = (data: MythicShopDataV2) => {
    const formattedData: any[] = []
    const groupedData: Record<string, any[]> = {}
    const groupOrder: string[] = []

    // 遍历所有商品数据
    data.catalogs.forEach((catalog) => {
        const groupName = getCategoryNameV2(catalog.catalog.key)
        const anchorId = getCategoryAnchorIdV2(catalog.catalog.key)

        // 初始化分组
        if (!groupedData[groupName]) {
            groupedData[groupName] = []
            groupOrder.push(groupName)
        }

        // 添加分组内的商品
        catalog.items.forEach((item) => {
            const price = getMythicEssenceCostV2(item)
            const timeUntilRefresh = getTimeUntilRefreshV2(item.endTime)
            groupedData[groupName].push({
                type: 'item',
                title: item.shopItemName,
                price,
                endTime: item.endTime,
                timeUntilRefresh,
                groupName,
                anchorId, // 使用英文锚点ID而不是中文
                url: 'https://lol.qq.com/'
            })
        })
    })

    // 按照指定顺序添加分组数据
    MYTHIC_SHOP_GROUP_ORDER.forEach((groupKey) => {
        // 获取组名（中文）
        const groupName = getCategoryNameV2(groupKey)
        if (groupedData[groupName]) {
            groupedData[groupName].forEach((item) => {
                formattedData.push(item)
            })
        }
    })

    // 添加剩余的分组（如果有的话）
    groupOrder.forEach((groupName) => {
        // 检查是否已经添加过该组
        const isAlreadyAdded = MYTHIC_SHOP_GROUP_ORDER.some(
            (groupKey) => getCategoryNameV2(groupKey) === groupName
        )

        if (!isAlreadyAdded) {
            groupedData[groupName].forEach((item) => {
                formattedData.push(item)
            })
        }
    })

    return formattedData
}

/**
 * 导航到神话商店指定锚点位置
 * @param anchorId 锚点ID
 * @param router Vue Router实例
 */
export const goToMythicShop = (anchorId: string, router: any) => {
    // 确保anchorId是字符串类型，避免传递事件对象
    const anchor = typeof anchorId === 'string' ? anchorId : ''

    const routeData = router.resolve({
        name: 'LolMythicShop',
        hash: anchor ? `#${anchor}` : undefined
    })
    window.open(routeData.href, '_blank')
}

// 主要的hook函数 (V2版本)
export const useMythicShopDataV2 = () => {
    const shopData = ref<MythicShopDataV2 | null>(null)
    const groupedProducts = ref<Record<string, Item[]>>({})

    // 处理商店数据
    const processShopDataV2 = (data: MythicShopDataV2) => {
        shopData.value = data

        // 按类型分组商品
        const groups: Record<string, Item[]> = {}

        console.log('groups', groups)

        data.catalogs.forEach((catalog) => {
            const groupKey = catalog.catalog.key
            console.log('groupKey', groupKey)

            if (!groups[groupKey]) {
                groups[groupKey] = []
            }

            catalog.items.forEach((item) => {
                groups[groupKey].push(item)
            })
        })

        console.log('groupsEnd', groups)

        groupedProducts.value = groups
    }

    return {
        shopData: shopData as Ref<MythicShopDataV2 | null>,
        groupedProducts: groupedProducts as Ref<Record<string, Item[]>>,
        processShopDataV2
    }
}
