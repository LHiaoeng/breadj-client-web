import request, { ApiResponse } from '@/utils/request'
import type { PbeChampion } from '@/types/lol/pbe_champion'

const getPbeChampionInfo = async (championId: number): Promise<ApiResponse<PbeChampion>> => {
    return request.get('/lol/getPbeChampionInfo', { championId })
}

export { getPbeChampionInfo }
