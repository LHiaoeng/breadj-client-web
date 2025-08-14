<script setup lang="ts">
import BackgroundLayer from '@/views/home/layers/BackgroundLayer.vue'
import MainLayer from '@/views/home/layers/MainLayer.vue'
import FeedbackLayer from '@/views/home/layers/FeedbackLayer.vue'
import { computed, onMounted } from 'vue'
import useDictStore from '@/store/modules/DictStore'
import { getDictList } from '@/api/dict'
import { dictCodes } from '@/views/home/settingConfig'
import { useSystemStore } from '@/store/modules/SystemStore'
import { storeToRefs } from 'pinia'
import { theme } from 'ant-design-vue'

const systemStore = useSystemStore()
const { mainContentWidth, bgOpacity } = storeToRefs(systemStore)

const { useToken } = theme
const { token } = useToken()

const themeVariables = computed(() => {
    return {
        '--controlHeight': token.value.controlHeight,
        '--margin': token.value.margin,
        '--padding': token.value.padding,
        '--colorBgContainer': token.value.colorBgContainer,
        '--borderRadiusLG': token.value.borderRadiusLG,
        '--colorText': token.value.colorText,
        '--primaryColor': token.value.colorPrimary,
        '--borderRadius': token.value.borderRadius,
        '--mainContentWidth': `${mainContentWidth.value}%`,
        '--bgOpacity': bgOpacity.value,
        '--colorPrimaryBorder': token.value.colorPrimaryBorder,
        '--colorPrimaryBorderHover': token.value.colorPrimaryBorderHover,
        '--fontSize': token.value.fontSize,
        '--boxShadow': token.value.boxShadow,
        '--sizeXL': token.value.sizeXL
    }
})

const dictStore = useDictStore()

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
})

onMounted(() => {
    getSysDictList()
})
</script>

<template>
    <div :style="themeVariables">
        <background-layer />
        <main-layer />
        <feedback-layer />
    </div>
</template>

<style scoped lang="scss"></style>
