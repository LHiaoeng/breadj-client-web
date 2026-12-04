import { defineStore } from 'pinia'

export type MythicShopViewMode = 'default' | 'lcu'

export interface MythicShopState {
    isSortingEnabled: boolean
    viewMode: MythicShopViewMode
    includeMiniProgramQr: boolean
}

const useMythicShopStore = defineStore('MythicShopStore', {
    state: (): MythicShopState => ({
        isSortingEnabled: false,
        viewMode: 'default',
        includeMiniProgramQr: true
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
        },

        setIncludeMiniProgramQr(includeMiniProgramQr: boolean) {
            this.includeMiniProgramQr = includeMiniProgramQr
        }
    },
    persist: {
        storage: localStorage,
        paths: ['isSortingEnabled', 'viewMode', 'includeMiniProgramQr']
    }
})

export default useMythicShopStore
