<script setup lang="ts">
import Website from '@/views/home/component/Website.vue'
import Footer from '@/views/home/component/Footer.vue'

import { useBackgroundStore } from '@/store/modules/BackgroundStore'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'
import { onMounted, ref } from 'vue'
import FloatButtonGroup from '@/views/home/component/FloatButtonGroup.vue'
import BackToTop from '@/views/home/component/BackToTop.vue'

const backgroundStore = useBackgroundStore()
const mainLayoutStore = useMainLayoutStore()

const scrollElement = ref<HTMLElement | null>(null)

// 滚动处理函数
const handleScroll = (event) => {
    // 获取滚动位置
    const { scrollTop } = event.target
    const { scrollHeight } = event.target
    const { clientHeight } = event.target

    // console.log('当前滚动位置:', scrollTop)
    // console.log('内容总高度:', scrollHeight)
    // console.log('可视区域高度:', clientHeight)

    mainLayoutStore.setScrollPosition(scrollTop)

    // 判断是否滚动到底部
    if (scrollHeight - scrollTop <= clientHeight + 1) {
        // 这里可以触发加载更多数据等操作
    }
    const scrollPosition = scrollTop
    // 透明度过渡：在 0-200px 范围内，透明度匀速过渡
    if (scrollPosition <= 200) {
        // 透明度从 1 渐变到 0.7
        const backgroundMaskOpacity = 1 - (scrollPosition / 200) * (1 - 0.7)
        backgroundStore.setBackgroundMaskOpacity(backgroundMaskOpacity)
    }
}

onMounted(() => {
    scrollElement.value = document.querySelector('.scrollCont')
})
</script>

<template>
    <div class="content">
        <div class="scrollCont" @scroll="handleScroll" ref="scrollElement">
            <div class="vs_cont">
                <div class="mc_caro">
                    <div class="musCard">
                        <FloatButtonGroup class="floatButtonGroup" />
                    </div>
                </div>
                <div class="vs">
                    <Website />
                </div>
                <Footer />
            </div>
            <a-back-top :visibility-height="200" :target="() => scrollElement" />
        </div>
    </div>
</template>

<style scoped lang="scss">
.content {
    display: block;
    //top: calc(5vh + 9.0625rem);
    top: 200px;
    overflow: hidden;
    width: 100%;
    bottom: 0;
    position: absolute;
    z-index: 2;

    .hp_cont {
        height: 100%;
        width: 80%;
        margin: auto;
        position: relative;
    }

    .scrollCont {
        outline: none;
        //width: calc(100% + 20px);
        width: 100%;
        /* 隐藏Firefox滚动条 */
        scrollbar-width: none;
        /* 隐藏IE/Edge旧版滚动条 */
        -ms-overflow-style: none;
        overflow-x: hidden;
        overflow-y: scroll;
        height: 100%;
        bottom: 0;
        position: absolute;

        .back-to-top-btn {
            position: fixed;
            bottom: 20px;
            right: 20px;
            z-index: 10;
        }

        :deep(.ant-float-btn) {
            opacity: 0.8;
        }

        .vs_cont {
            transition: all 0.2s;
            top: calc(100% - 48px);
            position: relative;
            width: 50%;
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

    /* 隐藏Chrome/Safari/Edge的滚动条 */
    .scrollCont::-webkit-scrollbar {
        display: none;
    }
}
</style>
