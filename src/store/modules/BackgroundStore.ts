import { defineStore } from 'pinia'
import { getImgColorPalette } from '@/utils/colorUtil'
import { computed } from 'vue'
import {
    backgroundSourceSelectedList,
    backgroundTypeSelectedList,
    isDailyBackground
} from '@/views/home/homeSettingConfig'
import { message } from 'ant-design-vue'
import ColorThemeSelector from '@/utils/ColorThemeSelector'
import { useSystemStore } from './SystemStore'
import { resolveResourceUrl } from '@/utils/resource-url-utils'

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
        isPreviewVisible: false, // 预览背景图
        previewPicUrl: ''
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

                            const { primary, secondary, accent } =
                                ColorThemeSelector.getBestColors(paletteArray)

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
        setIsPreviewVisible(isPreviewVisible: boolean) {
            this.isPreviewVisible = isPreviewVisible
        },
        setPreviewPicUrl(previewPicUrl: string) {
            this.previewPicUrl = previewPicUrl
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
