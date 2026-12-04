import { LCU_GROUP_LABELS, MYTHIC_SHOP_GROUPS } from '../constants'
import type { Item } from '../types'

export type LcuTileSize = 'large-square' | 'long-tile' | 'tall-tile' | 'default'
export type LcuSectionKey = 'featured' | 'biweekly' | 'weekly' | 'daily'

export interface LcuItemMeta {
    tileSize: LcuTileSize
    orderIndex: number
    assetUrl?: string
}

export interface LcuDisplayItem {
    item: Item
    displayName: string
    sectionKey: LcuSectionKey
    tileSize: LcuTileSize
    isChroma: boolean
    isIcon: boolean
    isEmote: boolean
    isWard: boolean
    isFinisher: boolean
    typeLabel: string
    notice: string
    primaryImageUrl: string
    fallbackImageUrls: string[]
}

const BUGUOGUO_MYTHIC_URL = 'https://api.buguoguo.cn/lol-store/v1/get-mythic-shop'

export const FALLBACK_PLACEHOLDER_SVG = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320"><rect width="320" height="320" fill="#0a1428"/><path d="M160 95 L205 160 L160 225 L115 160 Z" fill="none" stroke="#785a28" stroke-width="3"/><circle cx="160" cy="160" r="14" fill="#c8aa6e" opacity="0.5"/></svg>'
)}`

export const MYTHIC_ICON_FALLBACK_SVG = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"><path d="M12 2L19 9.5L12 22L5 9.5L12 2Z" fill="#C88EE8" stroke="#F3E5F5" stroke-width="1.4"/></svg>'
)}`

export function getLcuSectionKey(groupKey: string): LcuSectionKey {
    if (groupKey.includes(MYTHIC_SHOP_GROUPS.FEATURED.key)) return 'featured'
    if (groupKey.includes(MYTHIC_SHOP_GROUPS.BIWEEKLY_ROTATION.key)) return 'biweekly'
    if (groupKey.includes(MYTHIC_SHOP_GROUPS.WEEKLY_ROTATION.key)) return 'weekly'
    return 'daily'
}

export function getLcuSectionLabel(groupKey: string): string {
    return LCU_GROUP_LABELS[groupKey] || groupKey
}

/**
 * 格式化 LCU 客户端原版倒计时文本（例："5天 22小时 36分钟"、"0天 6小时 28分钟"）
 */
export function formatLcuDuration(endTime: string, includeZeroDays = false): string {
    if (!endTime) return ''
    const diffMs = new Date(endTime).getTime() - Date.now()
    if (Number.isNaN(diffMs) || diffMs <= 0) return '即将刷新'

    const totalMinutes = Math.max(1, Math.floor(diffMs / 60000))
    const days = Math.floor(totalMinutes / (60 * 24))
    const hours = Math.floor((totalMinutes % (60 * 24)) / 60)
    const minutes = totalMinutes % 60

    if (includeZeroDays || days > 0) {
        return `${days}天 ${hours}小时 ${minutes}分钟`
    }
    if (hours > 0) {
        return `${hours}小时 ${minutes}分钟`
    }
    return `${minutes}分钟`
}

export function detectItemKinds(item: Item) {
    const type = item.categoryType || ''
    const name = item.shopItemName || ''
    const isChroma = item.isChromas === '1' || type === 'CHROMAS'
    const isIcon = type === 'SUMMONER_ICON' || (!type && name.includes('图标'))
    const isEmote = type === 'EMOTE' || (!type && name.includes('表情'))
    const isWard = type === 'WARD_SKIN' || (!type && name.includes('守卫'))
    const isFinisher = type === 'NEXUS_FINISHER' || name.includes('终结特效')

    let typeLabel = '神话皮肤'
    if (isFinisher) typeLabel = '终结特效'
    else if (isChroma) typeLabel = '往期活动炫彩'
    else if (isIcon) typeLabel = '召唤师图标'
    else if (isEmote) typeLabel = '表情'
    else if (isWard) typeLabel = '守卫皮肤'
    else if (name.includes('至臻')) typeLabel = '至臻皮肤'

    return {
        isChroma,
        isIcon,
        isEmote,
        isWard,
        isFinisher,
        typeLabel
    }
}

export function getItemNotice(kinds: ReturnType<typeof detectItemKinds>): string {
    if (kinds.isFinisher) {
        return '不可在经典模式启用。装备后可在对局胜利摧毁敌方水晶时触发专属终结动画。'
    }
    if (kinds.isChroma) {
        return '兑换此炫彩需先拥有对应原皮肤。炫彩与对应图标分开兑换。'
    }
    if (kinds.isIcon) {
        return '仅包含召唤师图标，不含对应皮肤或炫彩。'
    }
    if (kinds.isEmote) {
        return '游戏内互动表情，可在藏品中装备至表情轮盘。'
    }
    if (kinds.isWard) {
        return '游戏内守卫皮肤，可在选人阶段或藏品中装备。'
    }
    return '不可在经典模式启用。'
}

export function inferFallbackTileSize(
    item: Item,
    sectionKey: LcuSectionKey,
    index: number
): LcuTileSize {
    if (sectionKey === 'biweekly') return 'tall-tile'
    if (sectionKey === 'weekly' || sectionKey === 'daily') return 'default'

    const kinds = detectItemKinds(item)
    if (kinds.isFinisher) return 'large-square'
    if (index === 0) return 'large-square'
    if (
        !kinds.isChroma &&
        !kinds.isIcon &&
        !kinds.isEmote &&
        !kinds.isWard &&
        item.categoryType === 'CHAMPION_SKIN' &&
        index <= 2
    ) {
        return 'long-tile'
    }
    return 'default'
}

export function buildLcuDisplayItem(
    item: Item,
    sectionKey: LcuSectionKey,
    index: number,
    meta?: LcuItemMeta
): LcuDisplayItem {
    const kinds = detectItemKinds(item)
    const tileSize = meta?.tileSize || inferFallbackTileSize(item, sectionKey, index)

    const urls: string[] = []
    if (sectionKey === 'biweekly' && item.instanceId) {
        urls.push(`https://game.gtimg.cn/images/lol/act/img/skinloading/${item.instanceId}.jpg`)
    }
    if (meta?.assetUrl) {
        urls.push(meta.assetUrl)
    }
    if (item.assetsUrl) {
        urls.push(item.assetsUrl)
    }
    if (item.bakAssetsUrl) {
        urls.push(item.bakAssetsUrl)
    }

    const deduped = Array.from(new Set(urls.filter(Boolean)))
    const primaryImageUrl = deduped[0] || FALLBACK_PLACEHOLDER_SVG
    const fallbackImageUrls = deduped.slice(1)

    const rawName = item.shopItemName || ''
    const displayName =
        kinds.isChroma && rawName && !rawName.endsWith('炫彩') ? `${rawName}炫彩` : rawName

    return {
        item,
        displayName,
        sectionKey,
        tileSize,
        ...kinds,
        notice: getItemNotice(kinds),
        primaryImageUrl,
        fallbackImageUrls
    }
}

/**
 * 可选拉取 Riot 原生 shoppefront 元数据（storeOrder + overrideTileSize + 官方贴图），
 * 失败时返回空 Map，自动降级至 breadj-client-web 自身数据，不影响渲染。
 */
export async function fetchBuguoguoLayoutMeta(): Promise<Map<string, LcuItemMeta>> {
    const metaMap = new Map<string, LcuItemMeta>()
    try {
        const res = await fetch(BUGUOGUO_MYTHIC_URL)
        if (!res.ok) return metaMap
        const json = await res.json()
        const catalogs = json?.body?.data
        if (!Array.isArray(catalogs)) return metaMap

        const sortedCatalogs = [...catalogs].sort(
            (a, b) => (Number(a?.storeOrder) || 99) - (Number(b?.storeOrder) || 99)
        )

        let globalOrder = 0
        sortedCatalogs.forEach((catalog) => {
            const rowMeta = catalog?.displayMetadata?.rowMetadata || {}
            const defaultSize = (catalog?.displayMetadata?.shoppefront?.defaultTileSize ||
                'default') as LcuTileSize
            const entries = Array.isArray(catalog?.entries) ? catalog.entries : []

            entries.forEach((entry: any) => {
                const fulfillment = entry?.purchaseUnits?.[0]?.fulfillment
                const itemId = String(fulfillment?.itemId || '')
                if (!itemId) return
                const overrideSize = (rowMeta?.[entry.id]?.overrideTileSize ||
                    defaultSize ||
                    'default') as LcuTileSize
                metaMap.set(itemId, {
                    tileSize: overrideSize,
                    orderIndex: globalOrder,
                    assetUrl: fulfillment?.AssetsUrl || undefined
                })
                globalOrder += 1
            })
        })
    } catch {
        // 静默降级至 breadj 本地接口数据
    }
    return metaMap
}
