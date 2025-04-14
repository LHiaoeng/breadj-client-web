import { defineStore } from 'pinia'
import { getImgColorPalette } from '@/utils/colorThiefUtil'
import { computed } from 'vue'
import { backgroundSourceSelectedList } from '@/views/home/settingConfig'
import { useSystemStore } from './SystemStore'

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
    dominantColor?: string // 主色
    palette?: Set<string>[] // 背景调色盘
}

export const useBackgroundStore = defineStore('BackgroundStore', {
    state: () => ({
        isVideoPlay: false,
        background: {} as Wallpaper,
        backgroundExpire: 0, // 过期时间。-1:不过期
        spinning: false,
        backgroundModalOpen: false,
        backgroundMaskOpacity: 1,
        paletteSpinning: false,
        isDailyBackground: false, // 每日一图开关
        backgroundSourceSelectedList // 背景类型列表
    }),
    actions: {
        setVideoPlay(isVideoPlay: boolean) {
            this.isVideoPlay = isVideoPlay
        },
        setBackground(background: Wallpaper) {
            this.spinning = true
            this.background = background

            this.setBgColorPalette(background)
        },
        setBgColorPalette(background: Wallpaper) {
            const imgPath =
                background.poster || (background.type === 1 ? background.url : undefined)

            if (imgPath) {
                this.paletteSpinning = true

                // 异步获取图片调色盘
                getImgColorPalette(imgPath)
                    .then((palette) => {
                        this.paletteSpinning = false

                        if (palette && palette.size > 0) {
                            const paletteArray = Array.from(palette)
                            const [dominantColor, ...restColors] = paletteArray

                            this.background.dominantColor = dominantColor
                            this.background.palette = restColors

                            const systemStore = useSystemStore()
                            const useBgColorPrimary = computed(() => systemStore.useBgColorPrimary)

                            if (useBgColorPrimary.value) {
                                systemStore.setColorPrimary(dominantColor)
                            }
                        }
                    })
                    .catch(() => {
                        this.paletteSpinning = false
                    })
            }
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
        setBackgroundSourceSelectedList(backgroundSourceSelectedList: number[]) {
            this.backgroundSourceSelectedList = backgroundSourceSelectedList
        }
    },
    persist: {
        storage: localStorage,
        paths: [
            'background',
            'backgroundExpire',
            'isDailyBackground',
            'backgroundSourceSelectedList'
        ]
    }
})
