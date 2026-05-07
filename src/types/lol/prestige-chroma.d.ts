/**
 * 臻彩藏馆接口定义
 */

// 皮肤系列
export interface SkinLine {
    id: number
    name: string
    description: string
}

// 皮肤宇宙
export interface SkinUniverse {
    id: number
    name: string
    description: string
}

// 臻彩信息
export interface PrestigeChroma {
    heroId: number
    heroName: string
    skinId: number
    itemMark: number
    disType: number
    itemScore: number
    itemName: string
    instanceId: string
    disImg: number
    imganimate: number
    rank: number
    startTime: string
    endTime: string
    startDate: string
    jurl: string
    cid: string
    sid: string
    timgUrl: string
    tid: string
    cname: string
    isNew: number
    skinLines: SkinLine[]
    universes: SkinUniverse[]
}
