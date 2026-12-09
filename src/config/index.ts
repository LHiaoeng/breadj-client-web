import { Dict, DictItem } from '@/api/dict'

export type LanguageInfo = {
    lang: string
    title: string
    symbol: string
}

export type SupportLanguage = Record<string, LanguageInfo>

// 项目标题
export const projectTitle = `${import.meta.env.VITE_APP_TITLE}`
// 项目描述
export const projectSlogan = `${import.meta.env.VITE_APP_SLOGAN}`

// Local Storage/ Session Storage 的 key 前缀 prefix
export const storageKeyPrefix = 'breadj/'

// 开启 websocket，开启此选项需要服务端同步支持 websocket 功能
// 若服务端不支持，则本地启动时，抛出 socket 异常，导致 proxyServer 关闭
export const enableWebsocket = true

// 开启布局设置
export const enableLayoutSetting = true

// 开启登录验证码
export const enableLoginCaptcha = true

// 是否开启国际化
export const enableI18n = true
// 项目默认语言
export const defaultLanguage = 'zh-CN'
// 支持的语言信息
export const supportLanguage: SupportLanguage = {
    'zh-CN': {
        lang: 'zh-CN',
        title: '简体中文',
        symbol: '🇨🇳'
    },
    'en-US': {
        lang: 'en-US',
        title: 'English',
        symbol: '🇺🇸'
    }
}

// 路由布局的组件名称
export const routerLayoutName = 'RouterLayout'
// 刷新时占位的空组件名
export const emptyNodeName = '_EmptyNode'
// 重定向的路由路径
export const redirectPath = '/redirect'
// 登录页的地址
export const loginPath = '/login'

export const enableDarkMode = true

// 默认主色（BreadJ v1.4 焦糖暖橙）
export const defaultColorPrimary = '#D66912'
// 默认背景透明度
export const defaultBgOpacity = 0.8

// iconfont网站logo图标项目Symbol链接
export const websiteLogoIconfontUrl = '//at.alicdn.com/t/c/font_4995671_rtfeedydpt.js'

// 字典配置
export const dictConfig = {
    wallpaperType: {
        code: 'wallpaper_type'
    },
    wallpaperSource: {
        code: 'wallpaper_source'
    },
    lolCategoryType: {
        code: 'lol_category_type'
    }
}

// 通用函数：根据 dictCode 获取字典项列表
export const getDictItemsByCode = (sysDictList: Dict[], dictCode: string): DictItem[] => {
    const dict = sysDictList.find((dictItem) => dictItem.dictCode === dictCode)
    return dict ? dict.dictItems : []
}
