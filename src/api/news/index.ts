interface newsResponse {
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
    num: string // 热度
    excerpt: string // 描述/摘要
    timestamp: number // 时间戳
    tagIds: string
    tag: string
    vid: string
    replies: string // 评论数
}

export type { newsResponse }
export default newsResponse
