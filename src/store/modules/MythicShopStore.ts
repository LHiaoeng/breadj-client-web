import { defineStore } from 'pinia'

export type MythicShopViewMode = 'default' | 'lcu'

export interface MythicShopState {
    isSortingEnabled: boolean
    viewMode: MythicShopViewMode
}

const useMythicShopStore = defineStore('MythicShopStore', {
    state: (): MythicShopState => ({
        isSortingEnabled: false,
        viewMode: 'default'
    }),
    actions: {
        setIsSortingEnabled(isSortingEnabled: boolean) {
            this.isSortingEnabled = isSortingEnabled
        },

        toggleSorting() {
            this.isSortingEnabled = !this.isSortingEnabled
        },

        setViewMode(viewMode: MythicShopViewMode) {
            this.viewMode = viewMode
        }
    },
    persist: {
        storage: localStorage,
        paths: ['isSortingEnabled', 'viewMode']
    }
})

export default useMythicShopStore
