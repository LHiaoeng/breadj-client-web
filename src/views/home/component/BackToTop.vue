<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { UpOutlined } from '@ant-design/icons-vue'
import { Button } from 'ant-design-vue'

const visible = ref(false)
let scrollElement: HTMLElement | null = null

const handleScroll = () => {
    if (!scrollElement) return
    visible.value = scrollElement.scrollTop > 200
}

const scrollToTop = () => {
    if (!scrollElement) return
    scrollElement.scrollTo({
        top: 0,
        behavior: 'smooth'
    })
}

onMounted(() => {
    // 直接获取滚动容器
    scrollElement = document.querySelector('.scrollCont')

    if (scrollElement) {
        // 初始检查滚动位置
        handleScroll()
        // 添加滚动监听
        scrollElement.addEventListener('scroll', handleScroll)
    } else {
        console.warn('Scroll container (.scrollCont) not found')
    }
})

onUnmounted(() => {
    if (scrollElement) {
        scrollElement.removeEventListener('scroll', handleScroll)
    }
})
</script>

<template>
    <Button v-show="visible" shape="circle" class="back-to-top-btn" @click="scrollToTop">
        <template #icon>
            <UpOutlined />
        </template>
    </Button>
</template>

<style scoped>
.back-to-top-btn {
    position: absolute;
    bottom: 20px;
    right: 20px;
    z-index: 10;
    opacity: 0.8;
}
</style>
