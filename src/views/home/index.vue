<script setup lang="ts">
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'
import { useBackgroundStore } from '@/store/modules/BackgroundStore'
import { storeToRefs } from 'pinia'
import FloatButtonGroup from '@/views/home/component/FloatButtonGroup.vue'
import Background from '@/views/home/component/Background.vue'
import Header from '@/views/home/component/Header.vue'
import Content from '@/views/home/component/Content.vue'
import Footer from '@/views/home/component/Footer.vue'
import BackgroundGallery from '@/views/home/component/BackgroundGallery.vue'

const store = useMainLayoutStore()
const { isShowMainLayout } = storeToRefs(store)
const backgroundStore = useBackgroundStore()
const { backgroundModalOpen } = storeToRefs(backgroundStore)

// 在页面加载完成后计算首屏时间
window.addEventListener('load', () => {
    const performanceEntries = performance.getEntriesByType('paint')
    const fcpEntry = performanceEntries.find((entry) => entry.name === 'first-contentful-paint')
    if (fcpEntry) {
        const fcpTime = fcpEntry.startTime
        console.log('首屏时间 (FCP):', fcpTime, '毫秒')
    } else {
        console.warn('无法获取首屏时间')
    }
})

const bgModalHandleCancel = () => {
    backgroundModalOpen.value = false
}
</script>

<template>
    <a-modal
        v-model:open="backgroundModalOpen"
        :footer="null"
        width="830px"
        :destroyOnClose="false"
        @cancel="bgModalHandleCancel"
    >
        <BackgroundGallery :modalOpen="backgroundModalOpen" />
        <template #title>
            <div class="backgroundGalleryHeading">自定义背景</div>
        </template>
    </a-modal>
    <Background />
    <a-flex class="mainLayout" vertical v-show="isShowMainLayout">
        <div class="overlayGradient"></div>
        <Header class="header" />
        <Content class="content" />
        <Footer />
        <FloatButtonGroup class="floatButtonGroup" :vertical="true" />
    </a-flex>
</template>

<style scoped lang="scss">
.mainLayout {
    display: flex;
    flex-direction: column;

    .overlayGradient {
        width: 100%;
        height: 100%;
        position: fixed;
        top: 0;
        //background-image: radial-gradient(rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.5) 100%),
        //    radial-gradient(rgba(0, 0, 0, 0) 33%, rgba(0, 0, 0, 0.3) 166%);
        //transform: translateZ(0px);
        //backface-visibility: hidden;
        //perspective: 1000px;
        //transition: all 0.07s ease-out 0s;
    }

    .header {
        position: relative;
        min-height: 64px;
    }

    .content {
        position: relative;
        flex: 1;
    }

    .floatButtonGroup {
        position: fixed;
        bottom: 7px;
        right: 12px;
        z-index: 100;
        transition: opacity 0.2s ease 0s;
    }
}
</style>
