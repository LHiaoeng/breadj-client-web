import request, { ApiResponse } from '@/utils/request'
import newsResponse from '@/api/news/index'

const getWeiboHot = async (): Promise<ApiResponse<newsResponse[]>> => {
    return request.get('/news/getWeiboNews')
}

export default getWeiboHot
