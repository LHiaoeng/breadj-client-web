import jsonp from 'jsonp'
import { useSearchSuggestionStore } from '@/store/modules/SearchSuggestionStore'

const BING_SUGGESTION_API_URL = 'https://sg1.api.bing.com/qsonhs.aspx'

interface BingSuggestionResponse {
    AS: {
        Results: {
            Type: string
            Suggests: {
                Txt: string // 实际建议文本字段
                Type: string
                Sk: string
            }[]
        }[]
    }
}

window.bingSug = (data: any) => {
    const searchSuggestionStore = useSearchSuggestionStore()
    try {
        // 结构化数据校验
        if (data && typeof data === 'object' && 'AS' in data) {
            const response = data as BingSuggestionResponse
            const suggestions =
                response.AS.Results?.flatMap((result) => result.Suggests) // 展开所有建议
                    ?.map((suggest) => suggest.Txt) // 提取文本字段
                    ?.filter(Boolean) || [] // 过滤无效值

            searchSuggestionStore.setSuggestions(suggestions)
        } else {
            searchSuggestionStore.setSuggestions([])
        }
    } catch (error) {
        console.error('Bing suggestion parsing error:', error)
        searchSuggestionStore.setSuggestions([])
    }
}

const fetchBingSuggestions = (query: string) => {
    // 构造请求参数
    const params = new URLSearchParams({
        q: query, // 搜索关键字
        cb: 'bingSug',
        type: 'cb'
    })

    if (query.length === 0) {
        useSearchSuggestionStore().setSuggestions([])
        return
    }

    // 发送 JSONP 请求
    jsonp(`${BING_SUGGESTION_API_URL}?${params}`)
}

export default fetchBingSuggestions
