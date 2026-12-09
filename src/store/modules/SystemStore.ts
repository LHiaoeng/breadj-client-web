import { acceptHMRUpdate, defineStore } from 'pinia'
import { theme } from 'antdv-next'
import { defaultBgOpacity, defaultColorPrimary } from '@/config'
import { TTSServiceProviderValues } from '@/services/tts/types'
import { EdgeTtsConfig } from '@/services/tts/edge/types'
import { DuiTtsConfig } from '@/services/tts/dui/types'

export interface SnowEffectConfig {
    enabled: boolean
    density: number
    speed: number
    size: number
    wind: number
    opacity: number
    interactive: boolean
}

export const DEFAULT_SNOW_EFFECT_CONFIG: SnowEffectConfig = {
    enabled: true,
    density: 80,
    speed: 1,
    size: 1,
    wind: 0.2,
    opacity: 0.8,
    interactive: true
}

export interface SystemStateType {
    themeStyle: string
    systemPrefersDark: boolean
    useBgColorPrimary: boolean
    colorPrimary: string
    bgOpacity: number
    isShowMainLayout: boolean
    title: string
    compactStyle: boolean // 紧凑风格
    happyWorkTheme: boolean // 快乐工作特效
    snowEffect: SnowEffectConfig // 首页全屏飘雪特效
    mainContentWidth: number
    showTour: boolean // 引导状态
    isFirstVisit: boolean // 是否首次访问
    defaultSearchEngine: string // 默认搜索引擎
    // TTS 相关配置
    ttsServiceProvider: string // TTS服务提供商
    ttsEdgeBaseUrl: string // Edge TTS基础URL
    ttsEdgeConfig: EdgeTtsConfig // Edge TTS配置
    ttsDuiConfig: DuiTtsConfig // DUI TTS配置
}

function computeAlgorithm(themeStyle: string, compactStyle: boolean, systemPrefersDark: boolean) {
    const algorithm = []
    if (themeStyle === 'auto') {
        algorithm.push(systemPrefersDark ? theme.darkAlgorithm : theme.defaultAlgorithm)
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
        title: '面包集',
        isShowMainLayout: true,
        themeStyle: 'light',
        systemPrefersDark:
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-color-scheme: dark)').matches,
        useBgColorPrimary: false,
        colorPrimary: defaultColorPrimary,
        bgOpacity: defaultBgOpacity,
        compactStyle: false,
        happyWorkTheme: true,
        snowEffect: { ...DEFAULT_SNOW_EFFECT_CONFIG },
        mainContentWidth: 60,
        showTour: true, // 默认显示引导
        isFirstVisit: true,
        defaultSearchEngine: 'baidu', // 默认搜索引擎
        // TTS 默认配置
        ttsServiceProvider: TTSServiceProviderValues.GBASE,
        ttsEdgeBaseUrl: '', // Edge TTS基础URL默认为空，必须由用户提供
        ttsEdgeConfig: {
            voice: 'zh-CN-YunxiNeural',
            speed: 1.0,
            pitch: 0,
            volume: 100,
            style: 'general'
        },
        ttsDuiConfig: {
            voiceId: 'qiumum_0gushi',
            speed: 1,
            volume: 100,
            audioType: 'wav'
        }
    }),
    actions: {
        setThemeStyle(themeStyle: string) {
            this.themeStyle = themeStyle
        },
        setSystemPrefersDark(systemPrefersDark: boolean) {
            this.systemPrefersDark = systemPrefersDark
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
        setHappyWorkTheme(happyWorkTheme: boolean) {
            this.happyWorkTheme = happyWorkTheme
        },
        setSnowEffect(config: Partial<SnowEffectConfig>) {
            this.snowEffect = {
                ...DEFAULT_SNOW_EFFECT_CONFIG,
                ...this.snowEffect,
                ...config
            }
        },
        resetSnowEffect() {
            this.snowEffect = { ...DEFAULT_SNOW_EFFECT_CONFIG }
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
        setTtsServiceProvider(provider: string) {
            this.ttsServiceProvider = provider
        },
        setTtsEdgeBaseUrl(url: string) {
            this.ttsEdgeBaseUrl = url
        },
        setTtsEdgeConfig(config: EdgeTtsConfig) {
            this.ttsEdgeConfig = { ...this.ttsEdgeConfig, ...config }
        },
        // 添加DUI TTS配置设置方法
        setTtsDuiConfig(config: DuiTtsConfig) {
            this.ttsDuiConfig = { ...this.ttsDuiConfig, ...config }
        }
    },
    getters: {
        getAlgorithm: (state) => {
            return computeAlgorithm(state.themeStyle, state.compactStyle, state.systemPrefersDark)
        },
        getSnowEffect: (state): SnowEffectConfig => ({
            ...DEFAULT_SNOW_EFFECT_CONFIG,
            ...state.snowEffect
        })
    },
    persist: {
        // key: 'system-store',
        storage: window.localStorage,
        paths: [
            'themeStyle',
            'colorPrimary',
            'compactStyle',
            'happyWorkTheme',
            'snowEffect',
            'bgOpacity',
            'useBgColorPrimary',
            'mainContentWidth',
            'showTour',
            'isFirstVisit',
            'defaultSearchEngine',
            'ttsServiceProvider',
            'ttsEdgeBaseUrl',
            'ttsEdgeConfig',
            'ttsDuiConfig' // 添加DUI配置到持久化存储
        ]
    }
})

if (import.meta.hot) {
    import.meta.hot.accept(acceptHMRUpdate(useSystemStore, import.meta.hot))
}
