import request, { ApiResponse } from '@/utils/request'
import type { MythicShopData } from '@/utils/mythicShopUtils'
import { ChromasVO } from '@/types/lol/chromas_vo.d'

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

export { getMythicShop, getMythicShopV2, getTencentChromasInfo }
