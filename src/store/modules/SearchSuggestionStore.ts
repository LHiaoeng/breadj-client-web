import { defineStore } from 'pinia'
import { DataSourceItemType } from 'ant-design-vue/es/auto-complete/'

interface SearchSuggestionType {
    value: string
}

export const useSearchSuggestionStore = defineStore('SearchSuggestionStore', {
    state: () => ({
        suggestions: [] as DataSourceItemType[]
    }),
    actions: {
        setSuggestions(suggestions: string[]) {
            this.suggestions =
                suggestions.length > 0
                    ? suggestions.map((item) => ({ value: item, label: item }))
                    : []
        }
    }
})
