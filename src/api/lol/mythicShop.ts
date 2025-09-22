import request, { ApiResponse } from '@/utils/request'

const getMythicShop = async (): Promise<ApiResponse<any[]>> => {
    return request.get('/getMythicShop')
}

const getMythicShopV2 = async (): Promise<ApiResponse<any[]>> => {
    return request.get('/getLolMythicShop')
}

export { getMythicShop, getMythicShopV2 }
