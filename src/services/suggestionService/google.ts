import jsonp from 'jsonp'
import useSearchSuggestionStore from '@/store/modules/SearchSuggestionStore'

const GOOGLE_SUGGESTION_API_URL = 'https://suggestqueries.google.com/complete/search'

window.googleSug = (data: any) => {
    const suggestions = data[1]
    useSearchSuggestionStore().setSuggestions(suggestions)
}

const fetchGoogleSuggestions = (query: string) => {
    // 构造请求参数
    const params = new URLSearchParams({
        client: 'chrome',
        q: query,
        jsonp: 'googleSug'
    })

    if (query.length === 0) {
        useSearchSuggestionStore().setSuggestions([])
        return
    }

    jsonp(`${GOOGLE_SUGGESTION_API_URL}?${params}`)
}

export default fetchGoogleSuggestions
