import request, { ApiResponse } from '@/utils/request'
import { newsResponse } from '@/api/news/index'

const getDouyinHot = async (): Promise<ApiResponse<newsResponse[]>> => {
    return request.get('/news/getDouyinNews')
}

export { getDouyinHot }
