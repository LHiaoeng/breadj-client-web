import jsonp from 'jsonp'
import { useSearchSuggestionStore } from '@/store/modules/SearchSuggestionStore'

const BAI_DU_SUGGESTION_API_URL = 'https://suggestion.baidu.com/su'

interface SuggestionResponse {
    q: string
    p: boolean
    s: string[]
}

window.baiduSug = (data: any) => {
    const searchSuggestionStore = useSearchSuggestionStore()
    try {
        if (typeof data === 'object' && data !== null && 'q' in data && 's' in data) {
            const suggestionResponse = data as SuggestionResponse
            searchSuggestionStore.setSuggestions(suggestionResponse.s)
        } else {
            searchSuggestionStore.setSuggestions([])
        }
    } catch (error) {
        searchSuggestionStore.setSuggestions([])
    }
}

const fetchBaiduSuggestions = (query: string) => {
    // 构造请求参数
    const params = new URLSearchParams({
        wd: query, // 搜索关键字
        cb: 'baiduSug' // 回调函数名，指向全局对象的方法
    })

    if (query.length === 0) {
        useSearchSuggestionStore().setSuggestions([])
        return
    }

    // 发送 JSONP 请求
    jsonp(`${BAI_DU_SUGGESTION_API_URL}?${params}`)
}

export default fetchBaiduSuggestions
