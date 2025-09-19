<script setup lang="ts">
import BackgroundLayer from '@/views/home/layers/BackgroundLayer.vue'
import MainLayer from '@/views/home/layers/MainLayer.vue'
import FeedbackLayer from '@/views/home/layers/FeedbackLayer.vue'
import { computed, onMounted, ref, watchEffect } from 'vue'
import useDictStore from '@/store/modules/DictStore'
import { getDictList } from '@/api/dict'
import { dictCodes } from '@/views/home/homeSettingConfig'
import { useSystemStore } from '@/store/modules/SystemStore'
import { storeToRefs } from 'pinia'
import { theme } from 'ant-design-vue'
import type { TourProps } from 'ant-design-vue'
import { useBackgroundStore } from '@/store/modules/BackgroundStore'

// Tour步骤常量定义
const TOUR_STEP = {
    WEBSITE_NAVIGATION: 3,
    BACK_TO_TOP: 4,
    CUSTOM_BG_BUTTON: 6
} as const

// 滚动位置常量定义
const SCROLL_POSITION = {
    WEBSITE_SECTION: 200,
    TOP: 0
} as const

const systemStore = useSystemStore()
const { mainContentWidth, bgOpacity, showTour, isFirstVisit } = storeToRefs(systemStore)

const backgroundStore = useBackgroundStore()
const { backgroundModalOpen } = storeToRefs(backgroundStore)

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

const dictStore = useDictStore()

// Tour相关
const tourOpen = ref<boolean>(false)
const showFirstVisitModal = ref<boolean>(false)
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

// 获取系统字典
const getSysDictList = async () => {
    const res = await getDictList({ dictCodes })
    const dictList = res.data
    dictStore.setSysDictList(dictList)
}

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

    // 检查是否是首次访问
    if (isFirstVisit.value) {
        // 首次访问，显示提示框
        showFirstVisitModal.value = true
    }
})

// 监听引导状态
watchEffect(() => {
    // 判断是否显示引导
    if (showTour.value && !isFirstVisit.value) {
        tourOpen.value = true
    }
})

const handleTourOpen = (val: boolean): void => {
    tourOpen.value = val
    systemStore.setShowTour(val)
}

// Tour结束时更新状态
const onTourFinish = () => {
    systemStore.setShowTour(false)
    // 关闭自定义背景弹窗
    backgroundModalOpen.value = false
}

/**
 * 处理Tour步骤变化
 * @param current 当前步骤索引
 */
const handleTourChange = (current: number) => {
    // 缓存DOM查询结果，避免重复查询
    const scrollElement = document.querySelector('.scrollCont') as HTMLElement | null

    // 滚动到网站导航部分
    if (current === TOUR_STEP.WEBSITE_NAVIGATION && scrollElement) {
        scrollElement.scrollTo({
            top: SCROLL_POSITION.WEBSITE_SECTION,
            behavior: 'smooth'
        })
        return
    }

    // 滚动回到顶部
    if (current === TOUR_STEP.BACK_TO_TOP && scrollElement) {
        scrollElement.scrollTo({
            top: SCROLL_POSITION.TOP,
            behavior: 'smooth'
        })
        return
    }

    // 点击自定义背景按钮
    if (current === TOUR_STEP.CUSTOM_BG_BUTTON) {
        const customBgBtn = document.querySelector('.customBgBtn') as HTMLElement | null
        if (customBgBtn) {
            customBgBtn.click()
        }
    }
}

// 处理首次访问模态框的确认操作
const handleFirstVisitConfirm = () => {
    // 记录用户已经访问过
    systemStore.setIsFirstVisit(false)
    // 关闭模态框
    showFirstVisitModal.value = false
    // 启动引导
    setTimeout(() => {
        tourOpen.value = true
    }, 500)
}

// 处理首次访问模态框的取消操作
const handleFirstVisitCancel = () => {
    // 记录用户已经访问过
    systemStore.setIsFirstVisit(false)
    // 关闭模态框
    showFirstVisitModal.value = false
    // 设置不显示引导
    systemStore.setShowTour(false)
}

onMounted(() => {
    getSysDictList()
})
</script>

<template>
    <div :style="themeVariables">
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
            :closable="false"
            :maskClosable="false"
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

<style scoped lang="scss"></style>
