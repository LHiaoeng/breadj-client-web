/**
 * PBE英雄信息接口定义
 */

// 英雄战术信息
interface TacticalInfo {
    style: number
    difficulty: number
    damageType: string
}

// 英雄玩法信息
interface PlaystyleInfo {
    damage: number
    durability: number
    crowdControl: number
    mobility: number
    utility: number
}

// 徽章信息
interface Emblem {
    name: string
    positions: Record<string, any>
    emblemPath: {
        small: string
        large: string
    }
}

// 皮肤线信息
interface SkinLine {
    id: number
}

interface Description {}

interface Rarity {}

// PBE炫彩信息
interface Chroma {
    id: number
    name: string
    chromaPath: string
    colors: string[]
    descriptions: Description[]
    rarities: Rarity[]
}

// 英雄皮肤信息
interface ChampionSkin {
    id: number
    isBase: boolean
    name: string
    splashPath: string
    uncenteredSplashPath: string
    tilePath: string
    loadScreenPath: string
    skinType: string
    rarity: string
    isLegacy: boolean
    splashVideoPath: string | null
    collectionSplashVideoPath: string | null
    collectionCardHoverVideoPath: string | null
    featuresText: string | null
    chromaPath: string | null
    emblems: Emblem[] | null
    regionRarityId: number
    rarityGemPath: string
    skinLines: SkinLine[] | null
    description: string | null
    loadScreenVintagePath: string
    chromas: Chroma[]
}

// PBE英雄数据接口
export interface PbeChampion {
    id: number
    name: string
    alias: string
    title: string
    shortBio: string
    tacticalInfo: TacticalInfo
    playstyleInfo: PlaystyleInfo
    squarePortraitPath: string
    stingerSfxPath: string
    chooseVoPath: string
    banVoPath: string
    roles: string[]
    recommendedItemDefaults: any[]
    skins: ChampionSkin[]
}
