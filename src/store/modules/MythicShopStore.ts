import { defineStore } from 'pinia'

export interface MythicShopState {
    isSortingEnabled: boolean
}

const useMythicShopStore = defineStore('MythicShopStore', {
    state: (): MythicShopState => ({
        isSortingEnabled: false
    }),
    actions: {
        setIsSortingEnabled(isSortingEnabled: boolean) {
            this.isSortingEnabled = isSortingEnabled
        },

        toggleSorting() {
            this.isSortingEnabled = !this.isSortingEnabled
        }
    },
    persist: {
        storage: localStorage,
        paths: ['isSortingEnabled']
    }
})

export default useMythicShopStore
