/** 扩展环境变量import.meta.env */
interface ImportMetaEnv {
    /** 标题 */
    VITE_APP_TITLE: string
    /** SLOGAN */
    VITE_APP_SLOGAN: string
    VITE_REVIEW_MODE?: string
    VITE_GTM_ID: string
    /** 接口地址 */
    VITE_REQUEST_BASE_URL: string
}
