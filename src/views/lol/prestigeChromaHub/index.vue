<script setup lang="ts">
import { ref, onMounted } from 'vue'
import type { CSSProperties } from 'vue'
import Footer from '@/views/home/component/Footer.vue'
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
            <a-layout-header
                :style="{
                    background: '#7dbcea',
                    padding: '0 20px',
                    height: '64px',
                    lineHeight: '64px',
                    color: 'white',
                    textAlign: 'center'
                }"
            >
                <h2 style="color: white; margin: 0">LOL 臻彩皮肤中心</h2>
            </a-layout-header>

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
.prestige-chroma-layout {
    //overflow-y: auto;

    .main-layout {
        margin-left: 200px;
        //min-height: 100vh;
    }

    .main-content {
        margin: 16px;
        //min-height: fit-content;
        overflow: initial;
    }

    .main-footer {
    }
}
</style>
