<script setup lang="ts">
import BackgroundLayer from '@/views/home/layers/BackgroundLayer.vue'
import MainLayer from '@/views/home/layers/MainLayer.vue'
import FeedbackLayer from '@/views/home/layers/FeedbackLayer.vue'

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
</script>

<template>
    <background-layer />
    <main-layer />
    <feedback-layer />
</template>

<style scoped lang="scss"></style>
