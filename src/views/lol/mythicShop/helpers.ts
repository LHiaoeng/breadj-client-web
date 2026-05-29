import useDictStore from '@/store/modules/DictStore'
import { CATEGORY_TYPE_SORT_ORDER, MYTHIC_SHOP_GROUP_ORDER, MYTHIC_SHOP_GROUPS } from './constants'
import type { Item, ItemTagConfig } from './types'

/**
 * 神话商店工具函数
 */

// ==================== 分组相关 ====================

/** 根据分组 key 获取中文名称 */
export const getCategoryName = (groupKey: string): string => {
    const group = Object.values(MYTHIC_SHOP_GROUPS).find((g) => groupKey.includes(g.key))
    return group ? group.name : groupKey
}

/** 根据分组 key 获取锚点 ID */
export const getCategoryAnchorId = (groupKey: string): string => {
    const group = Object.values(MYTHIC_SHOP_GROUPS).find((g) => groupKey.includes(g.key))
    return group ? group.anchorId : groupKey
}

// ==================== 商品类型相关 ====================

/** 从字典获取商品类型中文名称 */
export const getCategoryTypeName = (categoryType: string): string => {
    const dictStore = useDictStore()
    const categoryDict = dictStore.sysDictList.find((dict) => dict.dictCode === 'lol_category_type')

    if (categoryDict?.dictItems) {
        const item = categoryDict.dictItems.find((dictItem) => dictItem.value === categoryType)
        if (item?.name) return item.name
    }

    if (categoryType === 'CHROMAS') return '炫彩'
    return categoryType
}

/** 获取商品价格（神话精粹） */
export const getMythicEssenceCost = (item: Item): number => {
    return item.finalDelta
}

/** 根据商品类型和炫彩状态获取标签配置 */
export const getItemTagConfig = (categoryType: string, isChromas?: string): ItemTagConfig[] => {
    const categoryName = getCategoryTypeName(categoryType)

    switch (categoryType) {
        case 'CHAMPION_SKIN':
            if (isChromas === '1') return [{ text: '炫彩', color: '#ff6699' }]
            return [{ text: categoryName || '皮肤', color: '#ff9900' }]
        case 'CHROMAS':
            return [{ text: '炫彩', color: '#ff6699' }]
        case 'SUMMONER_ICON':
            return [{ text: categoryName || '图标', color: '#52c41a' }]
        case 'WARD_SKIN':
            return [{ text: categoryName || '守卫皮肤', color: '#722ed1' }]
        default:
            return [{ text: categoryName, color: '#1890ff' }]
    }
}

// ==================== 时间相关 ====================

/** 获取分组中最晚的截止时间 */
export const getGroupEndTime = (items: Item[]): string => {
    if (!items?.length) return ''
    const latestTime = Math.max(...items.map((item) => new Date(item.endTime).getTime()))
    return new Date(latestTime).toISOString()
}

/** 格式化毫秒为"X天X小时X分"文本 */
const formatDuration = (ms: number, prefix = ''): string => {
    const days = Math.floor(ms / (1000 * 60 * 60 * 24))
    const hours = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutes = Math.floor((ms % (1000 * 60 * 60)) / (1000 * 60))

    let result = prefix
    if (days > 0) result += `${days}天`
    if (hours > 0) result += `${hours}小时`
    if (minutes > 0) result += `${minutes}分`

    return result || `${prefix}少于1分钟`
}

/** 计算距离截止时间的剩余/过期时长 */
export const getTimeUntilRefresh = (endTime: string): string => {
    if (!endTime) return ''

    const diffMs = new Date(endTime).getTime() - Date.now()

    if (diffMs <= 0) {
        return formatDuration(Math.abs(diffMs), '已过期 ')
    }

    return formatDuration(diffMs)
}

/** 检查分组内所有商品的截止时间是否一致 */
export const isGroupTimeConsistent = (items: Item[]): boolean => {
    if (!items || items.length <= 1) return true
    const first = items[0].endTime
    return items.every((item) => item.endTime === first)
}

/** 格式化日期为中文可读格式 */
export const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('zh-CN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    })
}

// ==================== 排序相关 ====================

/** 对商品列表按类型→截止时间→价格排序 */
export const sortItems = (
    items: Item[],
    sortOrder: string[] = CATEGORY_TYPE_SORT_ORDER
): Item[] => {
    // 按 categoryType 分组（炫彩单独归组）
    const grouped: Record<string, Item[]> = {}

    items.forEach((item) => {
        const key = item.isChromas === '1' ? 'CHROMAS' : item.categoryType
        if (!grouped[key]) grouped[key] = []
        grouped[key].push(item)
    })

    // 组内排序：截止时间升序 → 价格降序
    Object.values(grouped).forEach((group) => {
        group.sort((a, b) => {
            const timeDiff = new Date(a.endTime).getTime() - new Date(b.endTime).getTime()
            return timeDiff !== 0 ? timeDiff : b.finalDelta - a.finalDelta
        })
    })

    // 按预设顺序合并
    const result: Item[] = []
    sortOrder.forEach((type) => {
        if (grouped[type]) result.push(...grouped[type])
    })
    // 追加未在预设顺序中的类型
    Object.entries(grouped).forEach(([type, groupItems]) => {
        if (!sortOrder.includes(type)) result.push(...groupItems)
    })

    return result
}

// ==================== 导航相关 ====================

/** 导航到神话商店指定锚点位置（新标签页） */
export const goToMythicShop = (anchorId: string, router: any) => {
    const anchor = typeof anchorId === 'string' ? anchorId : ''
    const routeData = router.resolve({
        name: 'LolMythicShop',
        hash: anchor ? `#${anchor}` : undefined
    })
    window.open(routeData.href, '_blank')
}

// ==================== 数据格式化 ====================

/** 格式化神话商店数据用于新闻卡片展示 */
export const formatMythicShopDataForNewsCard = (data: { catalogs: any[] }) => {
    const formattedData: any[] = []
    const groupedData: Record<string, any[]> = {}
    const groupOrder: string[] = []

    data.catalogs.forEach((catalog: any) => {
        const groupName = getCategoryName(catalog.catalog.key)
        const anchorId = getCategoryAnchorId(catalog.catalog.key)

        if (!groupedData[groupName]) {
            groupedData[groupName] = []
            groupOrder.push(groupName)
        }

        catalog.items.forEach((item: Item) => {
            groupedData[groupName].push({
                type: 'item',
                title: item.shopItemName,
                price: getMythicEssenceCost(item),
                endTime: item.endTime,
                timeUntilRefresh: getTimeUntilRefresh(item.endTime),
                groupName,
                categoryType: item.categoryType,
                isChromas: item.isChromas,
                anchorId,
                url: 'https://lol.qq.com/'
            })
        })
    })

    // 按预设顺序输出
    MYTHIC_SHOP_GROUP_ORDER.forEach((groupKey) => {
        const groupName = getCategoryName(groupKey)
        if (groupedData[groupName]) {
            formattedData.push(...groupedData[groupName])
        }
    })

    // 追加剩余分组
    groupOrder.forEach((groupName) => {
        const isAdded = MYTHIC_SHOP_GROUP_ORDER.some((key) => getCategoryName(key) === groupName)
        if (!isAdded) formattedData.push(...groupedData[groupName])
    })

    return formattedData
}
