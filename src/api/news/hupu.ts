import request, { ApiResponse } from '@/utils/request'
import newsResponse from '@/api/news/index'

const getHupuLolNews = async (): Promise<ApiResponse<newsResponse[]>> => {
    return request.get('/news/getHupuLolNews')
}

export default getHupuLolNews
