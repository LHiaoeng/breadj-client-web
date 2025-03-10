import { defineStore } from 'pinia'

interface SearchSuggestionType {
    value: string
}

export const useSearchSuggestionStore = defineStore('SearchSuggestionStore', {
    state: () => ({
        suggestions: [] as SearchSuggestionType[]
    }),
    actions: {
        setSuggestions(suggestions: string[]) {
            this.suggestions =
                suggestions.length > 0 ? suggestions.map((item) => ({ value: item })) : []
        }
    }
})
