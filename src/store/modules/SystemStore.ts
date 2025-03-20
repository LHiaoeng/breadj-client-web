import { defineStore } from 'pinia'
import { theme } from 'ant-design-vue'
import { defaultBgOpacity, defaultColorPrimary } from '@/config'

export interface SystemStateType {
    themeStyle: string
    colorPrimary: string
    bgOpacity: number
    isShowMainLayout: boolean
    title: string
    compactStyle: boolean
}
function computeAlgorithm(themeStyle: string, compactStyle: boolean) {
    const algorithm = []
    if (themeStyle === 'auto') {
        const isDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches
        algorithm.push(isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm)
    } else if (themeStyle === 'dark') {
        algorithm.push(theme.darkAlgorithm)
    } else if (themeStyle === 'light') {
        algorithm.push(theme.defaultAlgorithm)
    }

    if (compactStyle) {
        algorithm.push(theme.compactAlgorithm)
    }

    return algorithm
}

export const useSystemStore = defineStore('SystemStore', {
    state: (): SystemStateType => ({
        title: '面包街',
        isShowMainLayout: true,
        themeStyle: 'light',
        colorPrimary: defaultColorPrimary,
        bgOpacity: defaultBgOpacity,
        compactStyle: false
    }),
    actions: {
        setThemeStyle(themeStyle: string) {
            this.themeStyle = themeStyle
        },
        setColorPrimary(colorPrimary: string) {
            this.colorPrimary = colorPrimary
        },
        setBgOpacity(bgOpacity: number) {
            this.bgOpacity = bgOpacity
        }
    },
    getters: {
        getAlgorithm: (state) => {
            console.log('getAlgorithm', state.themeStyle, state.compactStyle)
            return computeAlgorithm(state.themeStyle, state.compactStyle)
        }
    },
    persist: {
        storage: localStorage,
        paths: ['themeStyle', 'colorPrimary', 'compactStyle', 'bgOpacity']
    }
})
