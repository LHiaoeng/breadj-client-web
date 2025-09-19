import request, { ApiResponse } from '@/utils/request'

const getMythicShop = async (): Promise<ApiResponse<any[]>> => {
    return request.get('/getMythicShop')
}

export default getMythicShop
