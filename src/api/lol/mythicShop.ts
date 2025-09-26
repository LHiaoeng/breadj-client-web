import request, { ApiResponse } from '@/utils/request'
import type { MythicShopData } from '@/utils/mythicShopUtils'

const getMythicShop = async (): Promise<ApiResponse<any[]>> => {
    return request.get('/getMythicShop')
}

const getMythicShopV2 = async (): Promise<ApiResponse<MythicShopData>> => {
    return request.get('/getLolMythicShop')
}

export { getMythicShop, getMythicShopV2 }
