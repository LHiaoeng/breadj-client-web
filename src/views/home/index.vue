<script setup lang="ts">
import { onMounted, onUnmounted, ref, watchEffect } from 'vue'
import { storeToRefs } from 'pinia'
import type { TourProps } from 'antdv-next'
import BackgroundLayer from '@/views/home/layers/BackgroundLayer.vue'
import MainLayer from '@/views/home/layers/MainLayer.vue'
import FeedbackLayer from '@/views/home/layers/FeedbackLayer.vue'
import { useSystemStore } from '@/store/modules/SystemStore'
import { useBackgroundStore } from '@/store/modules/BackgroundStore'

const TOUR_STEP = {
    WEBSITE_NAVIGATION: 3,
    BACK_TO_TOP: 4,
    CUSTOM_BG_BUTTON: 6
} as const

const SCROLL_POSITION = {
    WEBSITE_SECTION: 200,
    TOP: 0
} as const

const systemStore = useSystemStore()
const { showTour, isFirstVisit } = storeToRefs(systemStore)

const backgroundStore = useBackgroundStore()
const { backgroundModalOpen } = storeToRefs(backgroundStore)

const tourOpen = ref<boolean>(false)
const showFirstVisitModal = ref<boolean>(false)
let tourStartTimer: ReturnType<typeof setTimeout> | null = null

const tourSteps: TourProps['steps'] = [
    {
        title: '搜索框',
        description: '在这里可以进行关键词站外搜索，（站外搜索！）有多个搜索引擎可以选择',
        type: 'primary',
        target: () => document.querySelector('.searchBox') as HTMLElement
    },
    {
        title: '热点资讯',
        description: '这里展示一些平台的热点新闻和资讯',
        target: () => document.querySelector('.news-card') as HTMLElement
    },
    {
        title: '快捷方式',
        description: '这里可以添加您常用的网站快捷方式',
        target: () => document.querySelector('.custom-shortcut-container') as HTMLElement
    },
    {
        title: '网站导航',
        description: '向下滚动鼠标。这里提供了各种分类的常用网站导航',
        target: () => document.querySelector('.vs') as HTMLElement
    },
    {
        title: '设置面板',
        description: '点击这里可以打开设置面板，自定义您的主页',
        placement: 'left',
        target: () => document.querySelector('.setting_wrapper') as HTMLElement
    },
    {
        title: '背景控制',
        description: '这里可以控制背景切换',
        target: () => document.querySelector('.musCard') as HTMLElement
    },
    {
        title: '自定义背景',
        description: '点击这里可以自定义背景',
        target: () => document.querySelector('.customBgBtn') as HTMLElement
    },
    {
        title: '选择背景',
        description: '点击选择喜欢的背景',
        target: () => document.querySelector('.backgroundSelectionSection') as HTMLElement
    },
    {
        title: '设置背景',
        description: '点击“应用”按钮进行更换背景',
        target: () => document.querySelector('.applyBgBtn') as HTMLElement
    }
]

const checkFirstVisit = () => {
    if (!isFirstVisit.value) return
    // 移动端不自动弹出首次引导弹窗，避免小屏遮挡
    if (window.innerWidth < 768) {
        systemStore.setIsFirstVisit(false)
        systemStore.setShowTour(false)
        return
    }
    showFirstVisitModal.value = true
}

watchEffect(() => {
    if (showTour.value && !isFirstVisit.value) {
        tourOpen.value = true
    }
})

const handleTourOpen = (val: boolean): void => {
    tourOpen.value = val
    systemStore.setShowTour(val)
}

const onTourFinish = () => {
    systemStore.setShowTour(false)
    backgroundModalOpen.value = false
}

const handleTourChange = (current: number) => {
    const scrollElement = document.querySelector('.scrollCont') as HTMLElement | null

    if (current === TOUR_STEP.WEBSITE_NAVIGATION && scrollElement) {
        scrollElement.scrollTo({
            top: SCROLL_POSITION.WEBSITE_SECTION,
            behavior: 'smooth'
        })
        return
    }

    if (current === TOUR_STEP.BACK_TO_TOP && scrollElement) {
        scrollElement.scrollTo({
            top: SCROLL_POSITION.TOP,
            behavior: 'smooth'
        })
        return
    }

    if (current === TOUR_STEP.CUSTOM_BG_BUTTON) {
        const customBgBtn = document.querySelector('.customBgBtn') as HTMLElement | null
        customBgBtn?.click()
    }
}

const handleFirstVisitConfirm = () => {
    systemStore.setIsFirstVisit(false)
    showFirstVisitModal.value = false
    if (tourStartTimer) {
        clearTimeout(tourStartTimer)
    }
    tourStartTimer = setTimeout(() => {
        tourOpen.value = true
        tourStartTimer = null
    }, 500)
}

const handleFirstVisitCancel = () => {
    systemStore.setIsFirstVisit(false)
    showFirstVisitModal.value = false
    systemStore.setShowTour(false)
}

onMounted(() => {
    if (document.readyState === 'complete') {
        checkFirstVisit()
    } else {
        window.addEventListener('load', checkFirstVisit, { once: true })
    }
})

onUnmounted(() => {
    window.removeEventListener('load', checkFirstVisit)
    if (tourStartTimer) {
        clearTimeout(tourStartTimer)
        tourStartTimer = null
    }
})
</script>

<template>
    <div class="home-page">
        <background-layer />
        <main-layer />
        <feedback-layer />
        <a-tour
            v-model:open="tourOpen"
            :steps="tourSteps"
            @finish="onTourFinish"
            @close="handleTourOpen(false)"
            @change="handleTourChange"
        />
        <a-modal
            v-model:open="showFirstVisitModal"
            title="欢迎使用"
            centered
            width="min(460px, calc(100vw - 24px))"
            :closable="false"
            :mask-closable="false"
            @ok="handleFirstVisitConfirm"
            @cancel="handleFirstVisitCancel"
        >
            <template #footer>
                <a-button key="back" @click="handleFirstVisitCancel">暂时不用</a-button>
                <a-button key="submit" type="primary" @click="handleFirstVisitConfirm">
                    开始引导
                </a-button>
            </template>
            <p>欢迎首次访问本网站！是否需要进行漫游式引导来快速了解网站功能？</p>
        </a-modal>
    </div>
</template>

<style scoped lang="scss">
.home-page {
    width: 100%;
    height: 100vh;
    height: 100dvh;
    margin: 0;
    padding: 0;
    overflow: hidden;
    background-color: var(--bg-color);
}
</style>
