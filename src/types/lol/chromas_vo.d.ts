/**
 * 腾讯炫彩皮肤信息接口定义
 */

// PBE基础信息
interface PbeBaseInfo {
    id: number
    name: string
    chromaPath: string
    contentId: string
    colors: string[]
    descriptions: Array<{
        region: string
        description: string
    }>
    rarities: Array<{
        region: string
        rarity: number
    }>
}

// 炫彩皮肤同一系列的其他炫彩
interface SameSeriesTencentChroma {
    instanceId: string
    name: string
    pbeBaseInfo: PbeBaseInfo | null
    sameSeriesTencentChromasList: any[]
    sameSkinLineChromasList: any[]
    tencentChromas: boolean
    prestigeChromasTagImgUrl: string
    prestigeChromasTagName: string
}

// 腾讯炫彩皮肤信息
export interface ChromasVO {
    instanceId: string
    name: string
    pbeBaseInfo: PbeBaseInfo | null
    sameSeriesTencentChromasList: SameSeriesTencentChroma[]
    sameSkinLineChromasList: PbeBaseInfo[]
    tencentChromas: boolean
    prestigeChromasTagImgUrl: string
    prestigeChromasTagName: string
}
