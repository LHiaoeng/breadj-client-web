<script setup lang="ts">
import { theme } from 'antdv-next'
import { computed } from 'vue'
import Footer from '@/views/home/component/Footer.vue'
import useMythicShopStore from '@/store/modules/MythicShopStore'
import type { MythicShopViewMode } from '@/store/modules/MythicShopStore'
import LolMythicShopPage from './components/LolMythicShopPage.vue'
import LolMythicShopLcuPage from './lcuView/LolMythicShopLcuPage.vue'

const mythicShopStore = useMythicShopStore()

const viewMode = computed<MythicShopViewMode>(() => mythicShopStore.viewMode)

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
</script>

<template>
    <a-config-provider :theme="lcuThemeConfig">
        <div class="mythic-shop-root" :class="{ 'is-lcu-mode': viewMode === 'lcu' }">
            <KeepAlive>
                <component :is="activeViewComponent" />
            </KeepAlive>
            <Footer v-if="viewMode !== 'lcu'" />
        </div>
    </a-config-provider>
</template>

<style lang="scss" scoped>
.mythic-shop-root {
    min-height: 100vh;
    background-color: var(--colorBgLayout);

    &.is-lcu-mode {
        height: 100vh;
        overflow: hidden;
        background-color: #02060c;
    }
}

@media (max-width: 1024px) {
    .mythic-shop-root.is-lcu-mode {
        height: auto;
        min-height: 100vh;
        overflow: visible;
    }
}
</style>
