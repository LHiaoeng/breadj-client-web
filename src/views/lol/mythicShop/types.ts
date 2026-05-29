import type { Wallpaper } from '@/store/modules/BackgroundStore'

/**
 * 神话商店数据类型定义
 */

export interface Currency {
    name: string
    iconUrl: string
}

export interface CuSkinInfo {
    name: string
    isChromas: string
    chromas: string[]
    tag: string
    category: string
    source: string
    skinLabel: string
}

export interface HeroInfo {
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
    isTencentChromas: boolean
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
