<script setup lang="ts">
// This starter template is using Vue 3 <script setup> SFCs
// Check out https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup
import { computed, ref } from 'vue'
import type { Locale } from 'ant-design-vue/es/locale-provider'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import { useSystemStore } from '@/store/modules/SystemStore'
import { theme } from 'ant-design-vue'
import { storeToRefs } from 'pinia'

const locale = ref<Locale>(zhCN)

const systemStore = useSystemStore()
const { mainContentWidth, bgOpacity, showTour, isFirstVisit } = storeToRefs(systemStore)

const { useToken } = theme
const { token } = useToken()

const themeVariables = computed(() => {
    return {
        '--controlHeight': token.value.controlHeight,
        '--controlHeightLG': token.value.controlHeightLG,
        '--margin': token.value.margin,
        '--marginLG': token.value.marginLG,
        '--padding': token.value.padding,
        '--colorBgContainer': token.value.colorBgContainer,
        '--borderRadius': token.value.borderRadius,
        '--borderRadiusLG': token.value.borderRadiusLG,
        '--colorText': token.value.colorText,
        '--primaryColor': token.value.colorPrimary,
        '--mainContentWidth': `${mainContentWidth.value}%`,
        '--bgOpacity': bgOpacity.value,
        '--colorPrimaryBorder': token.value.colorPrimaryBorder,
        '--colorPrimaryBorderHover': token.value.colorPrimaryBorderHover,
        '--fontSize': token.value.fontSize,
        '--boxShadow': token.value.boxShadow,
        '--sizeXL': token.value.sizeXL,
        '--fontSizeHeading3': token.value.fontSizeHeading3
    }
})
</script>

<template>
    <a-config-provider
        :locale="locale"
        :theme="{
            algorithm: systemStore.getAlgorithm,
            token: {
                colorPrimary: systemStore.colorPrimary
            }
        }"
    >
        <router-view :style="themeVariables" />
    </a-config-provider>
</template>

<style lang="scss">
:root {
    --bg-color: rgba(34, 34, 34, 0.9);
}
</style>
