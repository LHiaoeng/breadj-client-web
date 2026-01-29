import type { Ref } from 'vue'
import { ref } from 'vue'
import useDictStore from '@/store/modules/DictStore'
import { Wallpaper } from '@/store/modules/BackgroundStore'

// 定义V2数据接口
interface Currency {
    name: string
    iconUrl: string
}

interface CuSkinInfo {
    name: string
    isChromas: string
    chromas: string[]
    tag: string
    category: string
    source: string
    skinLabel: string
}

interface HeroInfo {
    heroId: string
    name: string
    alias: string
    title: string
    roles: string[]
    isWeekFree: string
    attack: string
    defense: string
    magic: string
    difficulty: string
    selectAudio: string
    banAudio: string
    isARAMweekfree: string
    ispermanentweekfree: string
    changeLabel: string
    goldPrice: string
    couponPrice: string
    camp: string
    campId: string
    keywords: string
    instanceId: string
}

export interface Item {
    instanceId: string
    itemId: string
    shopItemName: string
    isChromas: string
    isTencentChromas: boolean // 是否臻彩
    assetsUrl: string
    bakAssetsUrl: string
    categoryType: string
    currency: Currency
    delta: number
    discountPercent: number
    discountedDelta: number
    finalDelta: number
    endTime: string
    cuSkinInfo: CuSkinInfo
    heroInfo: HeroInfo
    sourceCuSkinInfo: CuSkinInfo
    wallpaperList: Wallpaper[]
}

// 商品标签配置
export interface ItemTagConfig {
    text: string
    color: string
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

export interface MythicShopData {
    catalogs: Catalog[]
    updateTime: number
}

// ==================== 配置常量 ====================

// 神话商店分组配置常量
export const MYTHIC_SHOP_GROUPS = {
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
    MYTHIC_SHOP_GROUPS.DAILY_ROTATION.key,
    MYTHIC_SHOP_GROUPS.FEATURED.key,
    MYTHIC_SHOP_GROUPS.WEEKLY_ROTATION.key,
    MYTHIC_SHOP_GROUPS.BIWEEKLY_ROTATION.key
]

// categoryType 排序顺序配置常量（预设排序）
export const CATEGORY_TYPE_SORT_ORDER = [
    'CHAMPION_SKIN',
    'CHROMAS',
    'WARD_SKIN',
    'SUMMONER_ICON',
    'EMOTE'
]

// ==================== 工具函数 ====================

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

    if (categoryType === 'CHROMAS') {
        return '炫彩'
    }

    // 如果字典中没有找到，则返回原始值
    return categoryType
}

export const getCategoryName = (groupKey: string): string => {
    const group = Object.values(MYTHIC_SHOP_GROUPS).find((g) => groupKey.includes(g.key))
    return group ? group.name : groupKey
}

export const getCategoryAnchorId = (groupKey: string): string => {
    const group = Object.values(MYTHIC_SHOP_GROUPS).find((g) => groupKey.includes(g.key))
    return group ? group.anchorId : groupKey
}

export const getMythicEssenceCost = (item: Item): number => {
    return item.finalDelta
}

// 获取分组中最晚的截止时间
export const getGroupEndTime = (items: Item[]): string => {
    if (!items || items.length === 0) return ''

    const endTimes = items.map((item) => new Date(item.endTime).getTime())
    const latestTime = Math.max(...endTimes)
    return new Date(latestTime).toISOString()
}

// 计算距离下次刷新的时间 (V2版本)
export const getTimeUntilRefresh = (endTime: string): string => {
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
export const isGroupTimeConsistent = (items: Item[]): boolean => {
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
    // 先按 categoryType 分组
    const groupedItems: Record<string, Item[]> = {}

    items.forEach((item) => {
        // 如果是炫彩单独一组
        if (item.isChromas === '1') {
            if (!groupedItems.CHROMAS) {
                groupedItems.CHROMAS = []
            }
            groupedItems.CHROMAS.push(item)
            return
        }

        if (!groupedItems[item.categoryType]) {
            groupedItems[item.categoryType] = []
        }

        groupedItems[item.categoryType].push(item)
    })

    // 对每组内的商品进行排序：先按 endTime 从小到大，再按 finalDelta 从大到小
    Object.keys(groupedItems).forEach((categoryType) => {
        groupedItems[categoryType].sort((a, b) => {
            // 1. 按 endTime 从小到大排序
            const aTime = new Date(a.endTime).getTime()
            const bTime = new Date(b.endTime).getTime()
            if (aTime !== bTime) return aTime - bTime

            // 2. 按 finalDelta 从大到小排序
            return b.finalDelta - a.finalDelta
        })
    })

    // 按 sortOrder 顺序合并分组
    const result: Item[] = []
    sortOrder.forEach((categoryType) => {
        if (groupedItems[categoryType]) {
            result.push(...groupedItems[categoryType])
        }
    })

    // 添加未在 sortOrder 中定义的 categoryType
    Object.keys(groupedItems).forEach((categoryType) => {
        if (!sortOrder.includes(categoryType)) {
            result.push(...groupedItems[categoryType])
        }
    })

    return result
}

// 格式化神话商店数据用于新闻卡片展示
export const formatMythicShopDataForNewsCard = (data: MythicShopData) => {
    const formattedData: any[] = []
    const groupedData: Record<string, any[]> = {}
    const groupOrder: string[] = []

    // 遍历所有商品数据
    data.catalogs.forEach((catalog) => {
        const groupName = getCategoryName(catalog.catalog.key)
        const anchorId = getCategoryAnchorId(catalog.catalog.key)

        // 初始化分组
        if (!groupedData[groupName]) {
            groupedData[groupName] = []
            groupOrder.push(groupName)
        }

        // 添加分组内的商品
        catalog.items.forEach((item) => {
            const price = getMythicEssenceCost(item)
            const timeUntilRefresh = getTimeUntilRefresh(item.endTime)
            groupedData[groupName].push({
                type: 'item',
                title: item.shopItemName,
                price,
                endTime: item.endTime,
                timeUntilRefresh,
                groupName,
                categoryType: item.categoryType,
                isChromas: item.isChromas,
                anchorId,
                url: 'https://lol.qq.com/'
            })
        })
    })

    // 按照指定顺序添加分组数据
    MYTHIC_SHOP_GROUP_ORDER.forEach((groupKey) => {
        // 获取组名（中文）
        const groupName = getCategoryName(groupKey)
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
            (groupKey) => getCategoryName(groupKey) === groupName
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

// 根据categoryType和isChromas字段定义标签配置
export const getItemTagConfig = (categoryType: string, isChromas?: string): ItemTagConfig[] => {
    // 从字典获取分类名称
    const categoryName = getCategoryTypeName(categoryType)

    // 根据categoryType确定基础标签
    switch (categoryType) {
        case 'CHAMPION_SKIN':
            // 如果是炫彩皮肤，只显示炫彩标签
            if (isChromas === '1') {
                return [{ text: '炫彩', color: '#ff6699' }]
            }
            // 普通皮肤只显示皮肤标签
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

// 主要的hook函数 (V2版本)
export const useMythicShopData = () => {
    const shopData = ref<MythicShopData | null>(null)
    const groupedProducts = ref<Record<string, Item[]>>({})

    // 处理商店数据
    const processShopData = (data: MythicShopData) => {
        shopData.value = data

        // 按类型分组商品
        const groups: Record<string, Item[]> = {}

        data.catalogs.forEach((catalog) => {
            const groupKey = catalog.catalog.key

            if (!groups[groupKey]) {
                groups[groupKey] = []
            }

            catalog.items.forEach((item) => {
                let processedItem = item
                let { assetsUrl } = item
                let bakAssetsUrl
                if (item.categoryType === 'CHAMPION_SKIN' && item.isChromas !== '1') {
                    // https://game.gtimg.cn/images/lol/act/img/skinsource/Aatrox_555bcbb8-b728-46f2-a330-107ed9e96a87.jpg
                    const baseUrl = '//game.gtimg.cn/images/lol/act/img/skinsource/'
                    // game.gtimg.cn/images/lol/act/img/skin/big_aecd491c-d11e-4fa5-936c-f1288f0186ea.jpg
                    const bigImgBaseUrl = '//game.gtimg.cn/images/lol/act/img/skin/big_'

                    bakAssetsUrl = `${bigImgBaseUrl + item.instanceId}.jpg`

                    if (!item.assetsUrl || !item.assetsUrl.includes(baseUrl)) {
                        // 745c2445-c6da-4335-aefd-16cc5e792058 灰烬骑士 莫德凯撒 官方原画不存在
                        if (item.instanceId !== '745c2445-c6da-4335-aefd-16cc5e792058') {
                            assetsUrl = `${baseUrl + item.heroInfo.alias}_${item.instanceId}.jpg`
                        }
                    }
                }

                if (item.isChromas === '1') {
                    //  //game.gtimg.cn/images/lol/act/img/chromas/222/222022.png
                    bakAssetsUrl = `//game.gtimg.cn/images/lol/act/img/chromas/${item.heroInfo.heroId}/${item.itemId}.png`
                }

                processedItem = {
                    ...item,
                    assetsUrl,
                    bakAssetsUrl
                }

                groups[groupKey].push(processedItem)
            })
        })

        groupedProducts.value = groups
    }

    return {
        shopData: shopData as Ref<MythicShopData | null>,
        groupedProducts: groupedProducts as Ref<Record<string, Item[]>>,
        processShopData
    }
}
