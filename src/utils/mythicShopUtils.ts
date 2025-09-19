import type { Ref } from 'vue'
import { ref } from 'vue'

// 定义数据接口
interface Payment {
    name: string
    delta: number
}

interface Fulfillment {
    name: string
    assetsUrl: string
}

interface PurchaseUnit {
    paymentOptions: {
        payments: Payment[]
    }[]
    fulfillment: Fulfillment
}

interface CatalogEntry {
    name: string
    purchaseUnits: PurchaseUnit[]
    endTime: string
}

interface ProductData {
    name: string
    catalogEntries: CatalogEntry[]
}

interface MythicShopData {
    data: ProductData[]
}

// 神话商店分组配置常量
const MYTHIC_SHOP_GROUPS = {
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

type MythicShopGroupKey = keyof typeof MYTHIC_SHOP_GROUPS

// 数据处理相关函数
export const getCategoryName = (groupName: string): string => {
    const groupKeys = Object.keys(MYTHIC_SHOP_GROUPS) as MythicShopGroupKey[]
    const matchedGroup = groupKeys.find((groupKey) =>
        groupName.includes(MYTHIC_SHOP_GROUPS[groupKey].key)
    )

    if (matchedGroup) {
        return MYTHIC_SHOP_GROUPS[matchedGroup].name
    }

    return groupName
}

export const getCategoryAnchorId = (groupName: string): string => {
    const groupKeys = Object.keys(MYTHIC_SHOP_GROUPS) as MythicShopGroupKey[]
    const matchedGroup = groupKeys.find((groupKey) =>
        groupName.includes(MYTHIC_SHOP_GROUPS[groupKey].key)
    )

    if (matchedGroup) {
        return MYTHIC_SHOP_GROUPS[matchedGroup].anchorId
    }

    return groupName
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

export const getMythicEssenceCost = (purchaseUnit: PurchaseUnit): number => {
    const payments = purchaseUnit.paymentOptions[0]?.payments
    if (payments && payments.length > 0) {
        return payments[0].delta
    }
    return 0
}

// 获取分组中最晚的截止时间
export const getGroupEndTime = (entries: CatalogEntry[]): string => {
    if (!entries || entries.length === 0) return ''

    const endTimes = entries.map((entry) => new Date(entry.endTime).getTime())
    const latestTime = Math.max(...endTimes)
    return new Date(latestTime).toISOString()
}

// 计算距离下次刷新的时间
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

// 检查分组内所有商品的截止时间是否一致
export const isGroupTimeConsistent = (entries: CatalogEntry[]): boolean => {
    if (!entries || entries.length <= 1) return true

    const endTimes = entries.map((entry) => entry.endTime)
    const firstTime = endTimes[0]

    return endTimes.every((time) => time === firstTime)
}

// 主要的hook函数
export const useMythicShopData = () => {
    const shopData = ref<MythicShopData | null>(null)
    const groupedProducts = ref<Record<string, CatalogEntry[]>>({})

    // 处理商店数据
    const processShopData = (data: MythicShopData) => {
        shopData.value = data

        // 按类型分组商品
        const groups: Record<string, CatalogEntry[]> = {}

        data.data.forEach((product) => {
            // 根据商品名称提取分类
            let groupName = product.name
            const groupKeys = Object.keys(MYTHIC_SHOP_GROUPS) as MythicShopGroupKey[]
            const matchedGroup = groupKeys.find((groupKey) =>
                product.name.includes(MYTHIC_SHOP_GROUPS[groupKey].key)
            )

            if (matchedGroup) {
                groupName = MYTHIC_SHOP_GROUPS[matchedGroup].key
            }

            if (!groups[groupName]) {
                groups[groupName] = []
            }

            product.catalogEntries.forEach((entry) => {
                groups[groupName].push(entry)
            })
        })

        groupedProducts.value = groups
    }

    return {
        shopData: shopData as Ref<MythicShopData | null>,
        groupedProducts: groupedProducts as Ref<Record<string, CatalogEntry[]>>,
        processShopData
    }
}
