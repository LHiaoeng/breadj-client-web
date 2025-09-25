import request, { ApiResponse } from '@/utils/request'
import type { MythicShopDataV2 } from '@/utils/mythicShopUtilsV2'

const getMythicShop = async (): Promise<ApiResponse<any[]>> => {
    return request.get('/getMythicShop')
}

const getMythicShopV2 = async (): Promise<ApiResponse<MythicShopDataV2>> => {
    return request.get('/getLolMythicShop')
}

export { getMythicShop, getMythicShopV2 }
