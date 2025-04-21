import request, { ApiResponse } from '@/utils/request'

interface weiboResponse {
    id: string
    title: string
    extra: {
        icon: {
            url: string
            scale: number
        }
    }
    url: string
    mobileUrl: string
    num: number // 热度
}

const getWeiboHot = async (): Promise<ApiResponse<weiboResponse[]>> => {
    return request.get('/news/getWeiboNews')
}

export { getWeiboHot }
