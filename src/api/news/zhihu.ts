import request, { ApiResponse } from '@/utils/request'
import { newsResponse } from '@/api/news/index'

const getZhihuHot = async (): Promise<ApiResponse<newsResponse[]>> => {
    return request.get('/news/getZhihuNews')
}

export default getZhihuHot
