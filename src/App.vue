<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watchEffect } from 'vue'
import type { ConfigProviderProps } from 'antdv-next'
import zhCN from 'antdv-next/locale/zh_CN'
import { HappyProvider } from '@antdv-next/happy-work-theme'
import { useSystemStore } from '@/store/modules/SystemStore'
import { theme, useBreakpoint } from 'antdv-next'
import { storeToRefs } from 'pinia'

const locale = ref<ConfigProviderProps['locale']>(zhCN)

const systemStore = useSystemStore()
const {
    mainContentWidth,
    bgOpacity,
    themeStyle,
    systemPrefersDark,
    colorPrimary,
    compactStyle,
    happyWorkTheme
} = storeToRefs(systemStore)

const screens = useBreakpoint()

const isDarkMode = computed(() => {
    if (themeStyle.value === 'dark') return true
    if (themeStyle.value === 'auto') return systemPrefersDark.value
    return false
})

const handleSystemThemeChange = (event: MediaQueryListEvent) => {
    systemStore.setSystemPrefersDark(event.matches)
}

const configProviderTheme = computed<ConfigProviderProps['theme']>(() => ({
    algorithm: systemStore.getAlgorithm,
    token: {
        colorPrimary: colorPrimary.value
    }
}))

const activeToken = computed(() => theme.getDesignToken(configProviderTheme.value))

const responsiveMainContentWidth = computed(() => {
    if (screens.value.lg) {
        return `clamp(760px, ${mainContentWidth.value}vw, 1400px)`
    }
    if (screens.value.md) {
        return 'min(92vw, 900px)'
    }
    return 'calc(100vw - 24px)'
})

const themeVariables = computed<Record<string, string | number>>(() => {
    const t = activeToken.value
    return {
        '--controlHeight': t.controlHeight,
        '--controlHeightLG': t.controlHeightLG,
        '--margin': t.margin,
        '--marginXS': t.marginXS,
        '--marginLG': t.marginLG,
        '--padding': t.padding,
        '--colorBgContainer': t.colorBgContainer,
        '--colorBgElevated': t.colorBgElevated,
        '--colorBgLayout': t.colorBgLayout,
        '--colorBorderSecondary': t.colorBorderSecondary,
        '--colorFillTertiary': t.colorFillTertiary,
        '--borderRadius': t.borderRadius,
        '--borderRadiusLG': t.borderRadiusLG,
        '--colorText': t.colorText,
        '--colorTextSecondary': t.colorTextSecondary,
        '--primaryColor': t.colorPrimary,
        '--mainContentWidth': responsiveMainContentWidth.value,
        '--bgOpacity': bgOpacity.value,
        '--colorPrimaryBorder': t.colorPrimaryBorder,
        '--colorPrimaryBorderHover': t.colorPrimaryBorderHover,
        '--fontSize': t.fontSize,
        '--boxShadow': t.boxShadow,
        '--sizeXL': t.sizeXL,
        '--fontSizeHeading3': t.fontSizeHeading3,
        '--is-dark': isDarkMode.value ? '1' : '0',
        '--is-compact': compactStyle.value ? '1' : '0'
    }
})

watchEffect(() => {
    if (typeof document === 'undefined') return
    const root = document.documentElement
    root.dataset.theme = isDarkMode.value ? 'dark' : 'light'
    root.style.colorScheme = isDarkMode.value ? 'dark' : 'light'
    Object.entries(themeVariables.value).forEach(([key, value]) => {
        root.style.setProperty(key, String(value))
    })
})

let mediaQueryList: MediaQueryList | null = null

onMounted(() => {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
        mediaQueryList = window.matchMedia('(prefers-color-scheme: dark)')
        systemStore.setSystemPrefersDark(mediaQueryList.matches)
        if (typeof mediaQueryList.addEventListener === 'function') {
            mediaQueryList.addEventListener('change', handleSystemThemeChange)
        } else if (typeof mediaQueryList.addListener === 'function') {
            mediaQueryList.addListener(handleSystemThemeChange)
        }
    }
})

onUnmounted(() => {
    if (mediaQueryList) {
        if (typeof mediaQueryList.removeEventListener === 'function') {
            mediaQueryList.removeEventListener('change', handleSystemThemeChange)
        } else if (typeof mediaQueryList.removeListener === 'function') {
            mediaQueryList.removeListener(handleSystemThemeChange)
        }
        mediaQueryList = null
    }
})
</script>

<template>
    <HappyProvider v-slot="{ wave }" :enabled="happyWorkTheme">
        <a-config-provider :locale="locale" :theme="configProviderTheme" :wave="wave">
            <router-view :style="themeVariables" :data-theme="isDarkMode ? 'dark' : 'light'" />
        </a-config-provider>
    </HappyProvider>
</template>

<style lang="scss">
:root {
    --bg-color: rgba(34, 34, 34, 0.9);
}
</style>
