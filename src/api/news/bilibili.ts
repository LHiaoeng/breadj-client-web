import request, { ApiResponse } from '@/utils/request'
import { newsResponse } from '@/api/news/index'

const getBilibiliHot = async (): Promise<ApiResponse<newsResponse[]>> => {
    return request.get('/news/getBilibiliNews')
}

export { getBilibiliHot }
