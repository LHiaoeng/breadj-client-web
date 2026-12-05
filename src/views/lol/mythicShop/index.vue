<script setup lang="ts">
import { theme } from 'ant-design-vue'
import { computed } from 'vue'
import Footer from '@/views/home/component/Footer.vue'
import useMythicShopStore from '@/store/modules/MythicShopStore'
import type { MythicShopViewMode } from '@/store/modules/MythicShopStore'
import LolMythicShopPage from './components/LolMythicShopPage.vue'
import LolMythicShopLcuPage from './lcuView/LolMythicShopLcuPage.vue'

const { useToken } = theme
const { token } = useToken()
const mythicShopStore = useMythicShopStore()

const viewMode = computed<MythicShopViewMode>({
    get: () => mythicShopStore.viewMode,
    set: (val) => mythicShopStore.setViewMode(val)
})

const viewOptions = [
    { label: '默认视图', value: 'default' },
    { label: 'LOL 客户端视图', value: 'lcu' }
]

const activeViewComponent = computed(() =>
    viewMode.value === 'lcu' ? LolMythicShopLcuPage : LolMythicShopPage
)

const lcuThemeConfig = computed(() => {
    if (viewMode.value !== 'lcu') return undefined
    return {
        algorithm: theme.darkAlgorithm,
        token: {
            colorPrimary: '#c89b3c',
            colorBgContainer: '#09121e',
            colorBgElevated: '#010a13',
            colorBgLayout: '#02060c',
            colorText: '#f0e6d2',
            colorTextSecondary: '#a09b8c',
            colorBorder: '#463714',
            borderRadius: 3
        },
        components: {
            Segmented: {
                itemColor: '#a09b8c',
                itemHoverColor: '#f0e6d2',
                itemSelectedColor: '#f0e6d2',
                itemSelectedBg: '#1e2328',
                trackBg: '#09121e'
            }
        }
    }
})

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
    <a-config-provider :theme="lcuThemeConfig">
        <div
            :style="themeVariables"
            class="mythic-shop-root"
            :class="{ 'is-lcu-mode': viewMode === 'lcu' }"
        >
            <div v-if="viewMode !== 'lcu'" class="view-switcher-bar">
                <div class="view-switcher-inner">
                    <a-segmented v-model:value="viewMode" :options="viewOptions" />
                </div>
            </div>

            <KeepAlive>
                <component :is="activeViewComponent" />
            </KeepAlive>
            <Footer v-if="viewMode !== 'lcu'" />
        </div>
    </a-config-provider>
</template>

<style lang="scss" scoped>
.mythic-shop-root {
    background-color: var(--colorBgContainer);

    &.is-lcu-mode {
        height: 100vh;
        overflow: hidden;
        background-color: #02060c;
    }
}

.view-switcher-bar {
    display: flex;
    justify-content: flex-end;
    padding: 12px 20px 0;
}

.view-switcher-inner {
    display: flex;
    justify-content: flex-end;
    width: 100%;
    max-width: 1200px;
    margin: 0 auto;
}

@media (max-width: 1024px) {
    .mythic-shop-root.is-lcu-mode {
        height: auto;
        min-height: 100vh;
        overflow: visible;
    }
}
</style>
