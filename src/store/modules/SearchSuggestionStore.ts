import { defineStore } from 'pinia'
import { DefaultOptionType } from 'ant-design-vue/es/select'

const useSearchSuggestionStore = defineStore('SearchSuggestionStore', {
    state: () => ({
        suggestions: [] as DefaultOptionType[]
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

export default useSearchSuggestionStore
