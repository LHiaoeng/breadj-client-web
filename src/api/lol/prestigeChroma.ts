import request, { ApiResponse } from '@/utils/request'
import { PrestigeChroma } from '@/types/lol/prestige-chroma.d'

const getList = async (): Promise<ApiResponse<PrestigeChroma[]>> => {
    return request.get('/lol/prestige-chromas')
}

const getUpdateList = async (): Promise<ApiResponse<PrestigeChroma[]>> => {
    return request.get('/lol/prestige-chromas/updates')
}

export { getList, getUpdateList }
