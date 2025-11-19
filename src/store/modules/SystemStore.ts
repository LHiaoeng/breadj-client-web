import { defineStore } from 'pinia'
import { theme } from 'ant-design-vue'
import { defaultBgOpacity, defaultColorPrimary } from '@/config'
import { TTSServiceProviderEnum } from '@/services/tts/types'
import { EdgeTtsConfig } from '@/services/tts/edgeTTS'

export interface SystemStateType {
    themeStyle: string
    useBgColorPrimary: boolean
    colorPrimary: string
    bgOpacity: number
    isShowMainLayout: boolean
    title: string
    compactStyle: boolean // 紧凑风格
    mainContentWidth: number
    showTour: boolean // 引导状态
    isFirstVisit: boolean // 是否首次访问
    defaultSearchEngine: string // 默认搜索引擎
    // TTS 相关配置
    ttsServiceProvider: TTSServiceProviderEnum // TTS服务提供商
    ttsEdgeBaseUrl: string // Edge TTS基础URL
    ttsEdgeConfig: EdgeTtsConfig // Edge TTS配置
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
        useBgColorPrimary: false,
        colorPrimary: defaultColorPrimary,
        bgOpacity: defaultBgOpacity,
        compactStyle: false,
        mainContentWidth: 60,
        showTour: true, // 默认显示引导
        isFirstVisit: true,
        defaultSearchEngine: 'baidu', // 默认搜索引擎
        // TTS 默认配置
        ttsServiceProvider: TTSServiceProviderEnum.GBASE,
        ttsEdgeBaseUrl: '', // Edge TTS基础URL默认为空，必须由用户提供
        ttsEdgeConfig: {
            voice: 'zh-CN-YunxiNeural',
            speed: 1.0,
            pitch: 0,
            volume: 100,
            style: 'general'
        }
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
        },
        setUseBgColorPrimary(useBgColorPrimary: boolean) {
            this.useBgColorPrimary = useBgColorPrimary
        },
        // 添加设置引导显示状态的方法
        setShowTour(show: boolean) {
            this.showTour = show
        },
        setIsFirstVisit(isFirstVisit: boolean) {
            this.isFirstVisit = isFirstVisit
        },
        // 设置默认搜索引擎
        setDefaultSearchEngine(engine: string) {
            this.defaultSearchEngine = engine
        },
        // TTS 设置相关方法
        setTtsServiceProvider(provider: TTSServiceProviderEnum) {
            this.ttsServiceProvider = provider
        },
        setTtsEdgeBaseUrl(url: string) {
            this.ttsEdgeBaseUrl = url
        },
        setTtsEdgeConfig(config: EdgeTtsConfig) {
            this.ttsEdgeConfig = { ...this.ttsEdgeConfig, ...config }
        }
    },
    getters: {
        getAlgorithm: (state) => {
            return computeAlgorithm(state.themeStyle, state.compactStyle)
        }
    },
    persist: {
        // key: 'system-store',
        storage: window.localStorage,
        paths: [
            'themeStyle',
            'colorPrimary',
            'compactStyle',
            'bgOpacity',
            'useBgColorPrimary',
            'mainContentWidth',
            'showTour',
            'isFirstVisit',
            'defaultSearchEngine',
            'ttsServiceProvider',
            'ttsEdgeBaseUrl',
            'ttsEdgeConfig'
        ]
    }
})