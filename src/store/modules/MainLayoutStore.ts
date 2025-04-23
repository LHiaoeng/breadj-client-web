import { defineStore } from 'pinia'

export interface MainLayoutStoreType {
    isShowMainLayout: boolean
    scrollPosition: number
    isShowNewsCard: boolean
    isShowSearchComponent: boolean
}

export const useMainLayoutStore = defineStore('MainLayoutStore', {
    state: (): MainLayoutStoreType => ({
        isShowMainLayout: true,
        scrollPosition: 0,
        isShowNewsCard: true,
        isShowSearchComponent: true
    }),
    actions: {
        setScrollPosition(scrollPosition: number) {
            this.scrollPosition = scrollPosition
        }
    },
    persist: {
        storage: localStorage,
        paths: ['isShowNewsCard', 'isShowSearchComponent']
    }
})
