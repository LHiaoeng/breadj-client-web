<script setup lang="ts">
import { theme } from 'ant-design-vue'
import { computed } from 'vue'
import Footer from '@/views/home/component/Footer.vue'
import LolMythicShopPageV2 from './components/LolMythicShopPageV2.vue'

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
    <div :style="themeVariables" class="lol-mythic-shop-page-v2">
        <LolMythicShopPageV2 />
        <Footer />
    </div>
</template>

<style lang="scss" scoped>
.lol-mythic-shop-page-v2 {
    min-height: 100vh;
    height: 100vh;
    overflow-y: auto;
    background-color: var(--colorBgContainer);
}
</style>
