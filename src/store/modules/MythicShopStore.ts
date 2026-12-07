import { defineStore } from 'pinia'

export type MythicShopViewMode = 'default' | 'lcu'

export interface MythicShopState {
    isSortingEnabled: boolean
    viewMode: MythicShopViewMode
    includeMiniProgramQr: boolean
    showChromaBg: boolean
}

const useMythicShopStore = defineStore('MythicShopStore', {
    state: (): MythicShopState => ({
        isSortingEnabled: false,
        viewMode: 'default',
        includeMiniProgramQr: true,
        showChromaBg: true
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
        },

        setShowChromaBg(showChromaBg: boolean) {
            this.showChromaBg = showChromaBg
        }
    },
    persist: {
        storage: localStorage,
        paths: ['isSortingEnabled', 'viewMode', 'includeMiniProgramQr', 'showChromaBg']
    }
})

export default useMythicShopStore
