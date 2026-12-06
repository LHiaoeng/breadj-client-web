import { defineStore } from 'pinia'
import type { SelectProps } from 'antdv-next'

type DefaultOptionType = NonNullable<SelectProps['options']>[number]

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
