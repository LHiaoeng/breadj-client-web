<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { BackTop as FloatBackTop, theme, useBreakpoint } from 'antdv-next'
import { FilterOutlined } from '@antdv-next/icons'
import Footer from '@/views/home/component/Footer.vue'
import LogoSvg from '@/components/common/LogoSvg.vue'
import usePrestigeChromaHubStore from '@/store/modules/PrestigeChromaHubStore'
import Content from './components/Content.vue'
import Sider from './components/Sider.vue'

const { useToken } = theme
const { token } = useToken()
const screens = useBreakpoint()
const route = useRoute()
const prestigeChromaStore = usePrestigeChromaHubStore()

const isMobile = computed(() => !screens.value.md)
const drawerOpen = ref(false)

watch(isMobile, (mobile) => {
    if (!mobile) {
        drawerOpen.value = false
    }
})

// 兼容旧版 localStorage 全选持久化数据：全选时归一化为空数组表示“全部”
watch(
    () => prestigeChromaStore.categoryOptions.length,
    (allLen) => {
        if (allLen > 0 && prestigeChromaStore.selectedCids.length >= allLen) {
            prestigeChromaStore.setSelectedCids([])
        }
    },
    { immediate: true }
)

onMounted(() => {
    if (route.query.k) {
        const keyword = Array.isArray(route.query.k) ? route.query.k[0] : route.query.k
        if (keyword) {
            prestigeChromaStore.setSearchKeyword(keyword)
        }
    }
})

const filteredCount = computed(() => prestigeChromaStore.filteredPrestigeChromas.length)

const activeFilterCount = computed(() => {
    let count = prestigeChromaStore.selectedCids.length
    if (prestigeChromaStore.newChromaOnly) count += 1
    if (prestigeChromaStore.searchKeyword.trim()) count += 1
    return count
})

const pageTokenVars = computed<Record<string, string>>(() => ({
    '--pch-bg': token.value.colorBgContainer,
    '--pch-layout-bg': token.value.colorBgLayout,
    '--pch-fill-alter': token.value.colorFillAlter,
    '--pch-fill-secondary': token.value.colorFillSecondary,
    '--pch-border': token.value.colorBorderSecondary,
    '--pch-primary': token.value.colorPrimary,
    '--pch-primary-bg': token.value.colorPrimaryBg,
    '--pch-primary-border': token.value.colorPrimaryBorder,
    '--pch-primary-text': token.value.colorPrimaryText,
    '--pch-text': token.value.colorText,
    '--pch-text-secondary': token.value.colorTextSecondary,
    '--pch-text-tertiary': token.value.colorTextTertiary,
    '--pch-radius-lg': `${token.value.borderRadiusLG}px`,
    '--pch-shadow': token.value.boxShadowTertiary,
    '--pch-card-hover-shadow': token.value.boxShadowSecondary
}))

const drawerStyles = computed(() => ({
    section: {
        ...pageTokenVars.value
    },
    header: {
        padding: '12px 16px'
    },
    body: {
        padding: '12px 16px'
    }
}))
</script>

<template>
    <a-layout class="prestige-chroma-layout" :style="pageTokenVars">
        <!-- 桌面端固定左侧边栏 -->
        <a-layout-sider v-if="!isMobile" :width="240" class="desktop-sider">
            <Sider />
        </a-layout-sider>

        <!-- 移动端吸顶栏 + 侧边抽屉筛选 -->
        <header v-else class="mobile-header">
            <div class="mobile-header-left">
                <button type="button" class="mobile-brand-btn" @click="$router.push('/')">
                    <LogoSvg class="mobile-logo" />
                    <span>LOL 臻彩藏馆</span>
                </button>
                <span class="mobile-count">{{ filteredCount }} 款</span>
            </div>
            <a-badge :count="activeFilterCount" size="small">
                <a-button size="small" @click="drawerOpen = true">
                    <template #icon>
                        <filter-outlined />
                    </template>
                    筛选
                </a-button>
            </a-badge>
        </header>

        <a-drawer
            v-if="isMobile"
            :open="drawerOpen"
            placement="left"
            :size="280"
            :z-index="950"
            destroy-on-hidden
            title="筛选与排序"
            :styles="drawerStyles"
            @close="drawerOpen = false"
        >
            <Sider in-drawer />
        </a-drawer>

        <a-layout class="main-layout" :class="{ 'is-mobile': isMobile }">
            <a-layout-content class="main-content">
                <Content :is-mobile="isMobile" />
            </a-layout-content>

            <a-layout-footer class="main-footer">
                <Footer />
            </a-layout-footer>
        </a-layout>
    </a-layout>

    <FloatBackTop :visibility-height="240" />
</template>

<style scoped lang="scss">
.prestige-chroma-layout {
    --pch-card-body-padding: 10px 12px;

    min-height: 100vh;
    background: var(--pch-layout-bg);
}

.desktop-sider {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    z-index: 100;
    height: 100vh;
    overflow-y: auto;
    background: var(--pch-bg);
    border-right: 1px solid var(--pch-border);
}

.main-layout {
    margin-left: 240px;
    background: transparent;

    &.is-mobile {
        margin-left: 0;
    }
}

.main-content {
    min-height: 100vh;
    overflow: initial;
}

.main-footer {
    padding: 0;
    background: transparent;
}

.mobile-header {
    position: sticky;
    top: 0;
    z-index: 50;
    display: flex;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
    padding: 10px 12px;
    background: var(--pch-bg);
    border-bottom: 1px solid var(--pch-border);
    box-shadow: var(--pch-shadow);
}

.mobile-header-left {
    display: flex;
    gap: 8px;
    align-items: center;
    min-width: 0;
}

.mobile-brand-btn {
    display: inline-flex;
    gap: 6px;
    align-items: center;
    padding: 0;
    color: var(--pch-text);
    font-weight: 700;
    font-size: 16px;
    line-height: 1.3;
    background: transparent;
    border: none;
    cursor: pointer;

    .mobile-logo {
        width: 20px;
        height: 20px;
    }
}

.mobile-count {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    padding: 1px 7px;
    color: var(--pch-text-secondary);
    font-weight: 500;
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    line-height: 18px;
    white-space: nowrap;
    background: var(--pch-fill-alter);
    border-radius: 999px;
}

@media (max-width: 767px) {
    .prestige-chroma-layout {
        --pch-card-body-padding: 8px 10px;
    }

    .main-layout {
        margin-left: 0;
    }
}
</style>
