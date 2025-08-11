import request, { ApiResponse } from '@/utils/request'

import { newsResponse } from '@/api/news/index'

const getLolAnnouncementNews = async (): Promise<ApiResponse<newsResponse[]>> => {
    return request.get('/news/getLolAnnouncementNews')
}

export default getLolAnnouncementNews
