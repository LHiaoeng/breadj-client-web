import request, { ApiResponse } from '@/utils/request'
import { Item, MythicShopData } from '@/views/lol/mythicShop/types'
import { ChromasVO } from '@/types/lol/chromas_vo.d'
interface PageResult<T> {
    records: T[]
    total: number
    size: number
    current: number
}

const getMythicShop = async (): Promise<ApiResponse<any[]>> => {
    return request.get('/getMythicShop')
}

const getMythicShopV2 = async (): Promise<ApiResponse<MythicShopData>> => {
    return request.get('/getLolMythicShop')
}

// 获取臻彩信息
const getTencentChromasInfo = async (
    chromasInstanceId: string,
    chromasName: string
): Promise<ApiResponse<ChromasVO>> => {
    return request.get('/lol/getTencentChromasInfo', { chromasInstanceId, chromasName })
}

// 根据实例ID分页获取神话商店的数据
const queryMythicShopByInstanceId = async (
    instanceId: string
): Promise<ApiResponse<PageResult<Item>>> => {
    return request.get('/queryMythicShopByInstanceId', { instanceId })
}

export { getMythicShop, getMythicShopV2, getTencentChromasInfo, queryMythicShopByInstanceId }
