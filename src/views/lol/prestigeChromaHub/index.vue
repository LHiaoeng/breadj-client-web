<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { CSSProperties } from 'vue'
import Footer from '@/views/home/component/Footer.vue'
import LogoSvg from '@/components/common/LogoSvg.vue'
import Content from './components/Content.vue'
import Sider from './components/Sider.vue'

const isMobile = ref<boolean>(window.innerWidth < 768)

onMounted(() => {
    window.addEventListener('resize', () => {
        isMobile.value = window.innerWidth < 768
    })
})
</script>

<template>
    <a-layout class="prestige-chroma-layout">
        <a-layout-sider
            v-if="!isMobile"
            :style="{
                overflow: 'auto',
                height: '100vh',
                position: 'fixed',
                left: 0,
                top: 0,
                bottom: 0,
                zIndex: 100
            }"
        >
            <Sider />
        </a-layout-sider>

        <a-layout class="main-layout">
            <a-layout-content class="main-content">
                <Content />
            </a-layout-content>

            <a-layout-footer class="main-footer">
                <Footer />
            </a-layout-footer>
        </a-layout>
    </a-layout>
</template>

<style scoped lang="scss">
:deep(.ant-layout-sider) {
    background: var(--colorBgContainer);
}
.prestige-chroma-layout {
    .main-layout {
        margin-left: 200px;
        //min-height: 100vh;
    }

    .main-content {
        overflow: initial;
    }

    .main-footer {
    }
}
</style>
