import { defineStore } from 'pinia'
import { getImgColorPalette } from '@/utils/colorUtil'
import { computed } from 'vue'
import {
    backgroundSourceSelectedList,
    backgroundTypeSelectedList,
    isDailyBackground
} from '@/views/home/homeSettingConfig'
import { message } from 'antdv-next'
import ColorThemeSelector from '@/utils/ColorThemeSelector'
import { resolveResourceUrl } from '@/utils/resource-url-utils'
import { useSystemStore } from './SystemStore'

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
    palette?: string[] // 背景调色盘
}

export interface PreviewMedia {
    type: 1 | 2
    url: string
    poster?: string
    title?: string
}

export const useBackgroundStore = defineStore('BackgroundStore', {
    state: () => ({
        isVideoPlay: undefined,
        background: {} as Wallpaper,
        backgroundExpire: 0, // 过期时间。-1:不过期
        spinning: false,
        backgroundModalOpen: false,
        backgroundMaskOpacity: 1,
        paletteSpinning: false,
        isDailyBackground, // 每日一图开关
        backgroundSourceSelectedList, // 背景类型列表
        backgroundTypeSelectedList, // 背景类型列表
        isPreviewVisible: false, // 预览壁纸弹窗开关
        previewMedia: null as PreviewMedia | null // 预览壁纸媒体信息（支持图片与视频）
    }),
    actions: {
        setVideoPlay(isVideoPlay: boolean) {
            this.isVideoPlay = isVideoPlay
        },
        setBackground(background: Wallpaper) {
            if (!background || !background.url || background.url === this.background.url) {
                message.info('没有壁纸可切换')
                return
            }

            this.spinning = true
            this.background = background

            this.setBgColorPalette(background)
        },
        setBgColorPalette(background: Wallpaper) {
            const imgPath = resolveResourceUrl(
                background.poster || (background.type === 1 ? background.url : undefined)
            )

            if (imgPath) {
                this.paletteSpinning = true

                // 异步获取图片调色盘
                getImgColorPalette(imgPath)
                    .then((palette) => {
                        this.paletteSpinning = false

                        if (palette && palette.size > 0) {
                            const paletteArray = Array.from(palette)

                            const [dominantColor, ...restColors] = paletteArray

                            const { primary } = ColorThemeSelector.getBestColors(paletteArray)

                            this.background.dominantColor = dominantColor
                            this.background.palette = restColors

                            const systemStore = useSystemStore()
                            const useBgColorPrimary = computed(() => systemStore.useBgColorPrimary)

                            if (useBgColorPrimary.value) {
                                systemStore.setColorPrimary(primary)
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
        setBackgroundSourceSelectedList(selectedList: number[]) {
            this.backgroundSourceSelectedList = selectedList
        },
        setBackgroundTypeSelectedList(selectedList: number[]) {
            this.backgroundTypeSelectedList = selectedList
        },
        openPreview(media: Pick<Wallpaper, 'type' | 'url' | 'poster' | 'title'>) {
            if (!media || !media.url) return
            this.previewMedia = {
                type: media.type === 2 ? 2 : 1,
                url: media.url,
                poster: media.poster,
                title: media.title
            }
            this.isPreviewVisible = true
        },
        closePreview() {
            this.isPreviewVisible = false
        }
    },
    persist: {
        storage: localStorage,
        paths: [
            'background',
            'backgroundExpire',
            'isDailyBackground',
            'backgroundSourceSelectedList',
            'backgroundTypeSelectedList'
        ]
    }
})
