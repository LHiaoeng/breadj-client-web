import { defineStore } from 'pinia'

export interface MainLayoutStoreType {
    isShowMainLayout: boolean
    scrollPosition: number
}

export const useMainLayoutStore = defineStore('MainLayoutStore', {
    state: (): MainLayoutStoreType => ({
        isShowMainLayout: true,
        scrollPosition: 0
    }),
    actions: {
        setScrollPosition(scrollPosition: number) {
            this.scrollPosition = scrollPosition
        }
    }
})
