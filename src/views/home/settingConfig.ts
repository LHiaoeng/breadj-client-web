import { Dict, DictItem } from '@/api/dict'

// 默认选中壁纸来源
const backgroundSourceSelectedList: number[] = [1, 4, 6, 16]

const getWallpaperSourceList = (sysDictList: Dict[]): DictItem[] => {
    const wallpaperSourceDict = sysDictList.find((dict) => dict.dictCode === 'wallpaper_source')

    if (!wallpaperSourceDict) {
        return []
    }

    return wallpaperSourceDict.dictItems
}

export { getWallpaperSourceList, backgroundSourceSelectedList }
