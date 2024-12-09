<script setup lang="ts">
import Website from '@/views/home/component/Website.vue'
import Footer from '@/views/home/component/Footer.vue'

import { useBackgroundStore } from '@/store/modules/BackgroundStore'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'
import { storeToRefs } from 'pinia'
import { onMounted, onUnmounted } from 'vue'

const backgroundStore = useBackgroundStore()
const mainLayoutStore = useMainLayoutStore()

// const { backgroundMaskOpacity } = storeToRefs(backgroundStore)

// // 滚动事件处理
// const handleScroll = () => {
//     const scrollPosition = window.scrollY
//
//     // 透明度过渡：在 0-200px 范围内，透明度匀速过渡
//     if (scrollPosition <= 200) {
//         // 透明度从 1 渐变到 0.7
//         const backgroundMaskOpacity = 1 - (scrollPosition / 200) * (1 - 0.7)
//         console.log(backgroundMaskOpacity)
//         backgroundStore.setBackgroundMaskOpacity(backgroundMaskOpacity)
//         // backgroundMaskOpacity.value = 1 - (scrollPosition / 200) * (1 - 0.7)
//     } else {
//         // 滚动位置大于等于 200px 时，透明度保持为 1
//         // backgroundMaskOpacity.value = 1
//     }
// }

// 滚动处理函数
const handleScroll = (event) => {
    // 获取滚动位置
    const { scrollTop } = event.target
    const { scrollHeight } = event.target
    const { clientHeight } = event.target

    console.log('当前滚动位置:', scrollTop)
    console.log('内容总高度:', scrollHeight)
    console.log('可视区域高度:', clientHeight)

    mainLayoutStore.setScrollPosition(scrollTop)

    // 判断是否滚动到底部
    if (scrollHeight - scrollTop <= clientHeight + 1) {
        console.log('已滚动到底部!')
        // 这里可以触发加载更多数据等操作
    }
    const scrollPosition = scrollTop
    console.log('滚动距离:', scrollPosition)
    // 透明度过渡：在 0-200px 范围内，透明度匀速过渡
    if (scrollPosition <= 200) {
        // 透明度从 1 渐变到 0.7
        const backgroundMaskOpacity = 1 - (scrollPosition / 200) * (1 - 0.7)
        console.log('backgroundMaskOpacity', backgroundMaskOpacity)
        backgroundStore.setBackgroundMaskOpacity(backgroundMaskOpacity)
        // backgroundMaskOpacity.value = 1 - (scrollPosition / 200) * (1 - 0.7)
    }
}

// onMounted(() => {
//     console.log('document.body.scrollHeight', document.body.scrollHeight)
//     window.addEventListener('scroll', handleScroll)
// })
//
// onUnmounted(() => {
//     window.removeEventListener('scroll', handleScroll)
// })
</script>

<template>
    <div class="content">
        <div class="scrollCont" @scroll="handleScroll">
            <div class="vs_cont">
                <div class="mc_caro">
                    <div class="musCard">
                        <template v-for="_i in 5" :key="_i">
                            <a-button>Button</a-button>
                        </template>
                    </div>
                </div>
                <div class="vs">
                    <Website />
                </div>
                <Footer />
            </div>
        </div>
    </div>
</template>

<style scoped lang="scss">
.content {
    display: block;
    top: calc(5vh + 9.0625rem);
    min-width: 768px;
    overflow: hidden;
    width: 100%;
    bottom: 0;
    position: absolute;

    .hp_cont {
        height: 100%;
        width: 80%;
        margin: auto;
        position: relative;
    }

    .scrollCont {
        outline: none;
        width: calc(100% + 20px);
        -ms-overflow-style: none;
        overflow-x: hidden;
        overflow-y: scroll;
        height: 100%;
        bottom: 0;
        position: absolute;

        .vs_cont {
            transition: all 0.2s;
            top: calc(100% - 2.9375rem);
            position: relative;
            width: 80%;
            margin: auto;
            color: #111;

            .mc_caro {
                margin: auto;
                text-align: right;
                bottom: 0;
                position: relative;

                .musCard {
                    height: 2.5rem;
                    text-align: left;
                    right: 0;
                    display: inline-block;
                    margin-bottom: 0.5rem;
                    position: relative;
                    user-select: none;
                }
            }

            .vs {
                width: 100%;
            }
        }
    }
}
</style>
