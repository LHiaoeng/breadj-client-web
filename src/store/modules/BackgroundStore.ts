import { defineStore } from 'pinia'

export interface BackgroundSourceType {
    key: number
    tab: string
}

export interface BackgroundTypeType {
    key: number
    tab: string
}

export const backgroundTypeList: BackgroundTypeType[] = [
    {
        key: 1,
        tab: '图片'
    },
    {
        key: 2,
        tab: '视频'
    }
]

export interface BackgroundColorPalette {
    color: string // 主颜色值
    palette: string[] // 颜色集合
}

export interface Wallpaper {
    id?: number
    type?: number
    url: string
    urlBase?: string
    poster?: string
    copyright?: string
    copyrightLink?: string
    title?: string
    titleLink?: string
    description?: string
    source?: number
    launchTime?: string
    bingCountry?: string
}

export const useBackgroundStore = defineStore('BackgroundStore', {
    state: () => ({
        isVideoPlay: false,
        background: {} as Wallpaper,
        backgroundExpire: 0, // 过期时间。-1:不过期
        spinning: false,
        backgroundModalOpen: false,
        backgroundMaskOpacity: 1,
        backgroundColorPalette: {}
    }),
    actions: {
        setVideoPlay(isVideoPlay: boolean) {
            this.isVideoPlay = isVideoPlay
        },
        setBackground(background: Wallpaper) {
            this.spinning = true
            this.background = background
        },
        setBackgroundExpire(expire: number) {
            this.backgroundExpire = expire
        },
        setBackgroundModalOpen(backgroundModalOpen: boolean) {
            this.backgroundModalOpen = backgroundModalOpen
        },
        setBackgroundMaskOpacity(backgroundMaskOpacity: number) {
            this.backgroundMaskOpacity = backgroundMaskOpacity
        },
        setBackgroundColorPalette(backgroundColorPalette: BackgroundColorPalette) {
            this.backgroundColorPalette = backgroundColorPalette
        }
    },
    persist: {
        storage: localStorage,
        paths: ['background', 'backgroundExpire']
    }
})
