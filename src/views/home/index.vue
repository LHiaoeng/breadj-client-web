<script setup lang="ts">
import BackgroundLayer from '@/views/home/layers/BackgroundLayer.vue'
import MainLayer from '@/views/home/layers/MainLayer.vue'
import FeedbackLayer from '@/views/home/layers/FeedbackLayer.vue'
import { onMounted } from 'vue'
import useDictStore from '@/store/modules/DictStore'
import { storeToRefs } from 'pinia'
import { getDictList } from '@/api/dict'

const dictStore = useDictStore()

const { sysDictList } = storeToRefs(dictStore)

// 获取系统字典
const getSysDictList = async () => {
    if (sysDictList.value.length === 0) {
        const res = await getDictList({ dictCodes: ['wallpaper_source'] })
        const dictList = res.data
        dictStore.setSysDictList(dictList)
    }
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
    <background-layer />
    <main-layer />
    <feedback-layer />
</template>

<style scoped lang="scss"></style>
