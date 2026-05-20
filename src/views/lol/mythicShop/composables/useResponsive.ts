import { computed, onMounted, onUnmounted, ref } from 'vue'

/**
 * 响应式布局 composable
 * 使用 CSS 断点逻辑，通过 matchMedia 监听实现响应式
 */
// eslint-disable-next-line import/prefer-default-export
export function useResponsive() {
    // 断点定义（与 CSS 媒体查询保持一致）
    const BREAKPOINTS = {
        mobile: 768,
        tablet: 1024
    } as const

    const windowWidth = ref(window.innerWidth)
    const isPortrait = ref(window.matchMedia('(orientation: portrait)').matches)

    const isMobile = computed(() => windowWidth.value < BREAKPOINTS.mobile)
    const isTablet = computed(
        () => windowWidth.value >= BREAKPOINTS.mobile && windowWidth.value < BREAKPOINTS.tablet
    )
    const isDesktop = computed(() => windowWidth.value >= BREAKPOINTS.tablet)

    // 每行商品数量：移动端1列，平板竖屏2列/横屏3列，PC端4列
    const columns = computed(() => {
        if (isMobile.value) return 1
        if (isTablet.value) return isPortrait.value ? 2 : 3
        return 4
    })

    let resizeHandler: (() => void) | null = null
    // eslint-disable-next-line no-unused-vars
    let orientationHandler: ((_e: MediaQueryListEvent) => void) | null = null
    const mediaQuery = window.matchMedia('(orientation: portrait)')

    onMounted(() => {
        resizeHandler = () => {
            windowWidth.value = window.innerWidth
        }
        window.addEventListener('resize', resizeHandler)

        orientationHandler = (e: MediaQueryListEvent) => {
            isPortrait.value = e.matches
        }
        mediaQuery.addEventListener('change', orientationHandler)
    })

    onUnmounted(() => {
        if (resizeHandler) window.removeEventListener('resize', resizeHandler)
        if (orientationHandler) mediaQuery.removeEventListener('change', orientationHandler)
    })

    return {
        isMobile,
        isTablet,
        isDesktop,
        isPortrait,
        columns
    }
}
