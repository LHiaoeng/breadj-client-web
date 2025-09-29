/**
 * 腾讯炫彩皮肤信息接口定义
 */

// 炫彩皮肤同一系列的其他炫彩
interface SameSeriesTencentChroma {
    instanceId: string
    name: string
    tencentChromas: boolean
}

// 腾讯炫彩皮肤信息
export interface ChromasVO {
    instanceId: string
    name: string
    sameSeriesTencentChromasList: SameSeriesTencentChroma[]
    tencentChromas: boolean
}
