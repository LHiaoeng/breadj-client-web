import request, { ApiResponse } from '@/utils/request'
import { Wallpaper } from '@/store/modules/BackgroundStore'
import type { PbeChampion } from '@/types/lol/pbe_champion'

const getPbeChampionInfo = async (championId: number): Promise<ApiResponse<PbeChampion>> => {
    return request.get('/lol/getPbeChampionInfo', { championId })
}

const getWallpaperByInstanceId = async (instanceId: string): Promise<ApiResponse<Wallpaper[]>> => {
    return request.get('/getWallpaperByInstanceId', { instanceId })
}

export { getPbeChampionInfo, getWallpaperByInstanceId }
