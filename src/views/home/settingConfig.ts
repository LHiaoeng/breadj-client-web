import { Dict, DictItem } from '@/api/dict'

const dictConfig = {
    wallpaperType: {
        code: 'wallpaper_type'
    },
    wallpaperSource: {
        code: 'wallpaper_source'
    }
}

// 提取dictConfig每个对象的code
const dictCodes: string[] = Object.values(dictConfig).map((item) => item.code)

// 每日一图
const isDailyBackground: boolean = true

// 默认选中壁纸来源
const backgroundSourceSelectedList: number[] = [1, 4, 6, 16]

// 默认选中壁纸类型
const backgroundTypeSelectedList: number[] = [1, 2]

// 通用函数：根据 dictCode 获取字典项列表
const getDictItemsByCode = (sysDictList: Dict[], dictCode: string): DictItem[] => {
    const dict = sysDictList.find((dictItem) => dictItem.dictCode === dictCode)
    return dict ? dict.dictItems : []
}

export {
    getDictItemsByCode,
    backgroundSourceSelectedList,
    backgroundTypeSelectedList,
    isDailyBackground,
    dictCodes,
    dictConfig
}
