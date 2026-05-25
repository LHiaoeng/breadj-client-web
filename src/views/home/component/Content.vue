<script setup lang="ts">
import Website from '@/views/home/component/Website.vue'
import Footer from '@/views/home/component/Footer.vue'

import { useBackgroundStore } from '@/store/modules/BackgroundStore'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'
import { computed, onMounted, ref } from 'vue'
import { DownOutlined, UpOutlined } from '@ant-design/icons-vue'
import FloatButtonGroup from '@/views/home/component/FloatButtonGroup.vue'

const backgroundStore = useBackgroundStore()
const mainLayoutStore = useMainLayoutStore()

const scrollElement = ref<HTMLElement | null>(null)

// 滚动切换的预览距离（露出多少下方内容）
const PREVIEW_SCROLL_DISTANCE = 200

// 滚动处理函数
const handleScroll = (event) => {
    // 获取滚动位置
    const { scrollTop } = event.target
    const { scrollHeight } = event.target
    const { clientHeight } = event.target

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

// 是否已经向下滚动了（露出了下方内容）
const isContentRevealed = computed(() => mainLayoutStore.scrollPosition > 0)

// 切换滚动状态：未滚动则向下露出内容，已滚动则收起回顶部
const toggleScrollPreview = () => {
    if (!scrollElement.value) return

    if (isContentRevealed.value) {
        // 收起：滚动回顶部
        scrollElement.value.scrollTo({ top: 0, behavior: 'smooth' })
    } else {
        // 展开：向下滚动一段距离
        scrollElement.value.scrollTo({
            top: PREVIEW_SCROLL_DISTANCE,
            behavior: 'smooth'
        })
    }
}

onMounted(() => {
    scrollElement.value = document.querySelector('.scrollCont')
    // 让滚动容器获取焦点，使键盘滚动快捷键（End/Home/PageDown等）生效
    scrollElement.value?.focus()
})
</script>

<template>
    <div class="content">
        <div class="scrollCont" @scroll="handleScroll" ref="scrollElement" tabindex="-1">
            <div class="vs_cont">
                <div class="mc_caro">
                    <div class="scrollToggleWrap">
                        <a-button
                            type="text"
                            class="scrollToggleBtn"
                            :title="isContentRevealed ? '收起内容' : '查看更多内容'"
                            @click="toggleScrollPreview"
                        >
                            <UpOutlined v-if="isContentRevealed" />
                            <DownOutlined v-else />
                        </a-button>
                    </div>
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
    top: 200px;
    overflow: hidden;
    width: 100%;
    bottom: 0;
    position: absolute;
    z-index: $mainContent-zIndex;

    .hp_cont {
        height: 100%;
        margin: auto;
        position: relative;
    }

    .scrollCont {
        outline: none;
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
        opacity: var(--bgOpacity);

        .back-to-top-btn {
            position: fixed;
            bottom: 20px;
            right: 20px;
            z-index: 10;
        }

        .vs_cont {
            top: calc(100% - (var(--controlHeight) * 1px) - (var(--margin) * 1px));
            position: relative;
            width: var(--mainContentWidth);
            margin: auto;

            .mc_caro {
                margin: auto;
                display: flex;
                justify-content: space-between;
                align-items: center;
                bottom: 0;
                position: relative;

                .scrollToggleWrap {
                    background: var(--colorBgContainer);
                    border-radius: calc(var(--borderRadiusLG) * 1px);
                    margin-bottom: calc(var(--margin) * 1px);
                    user-select: none;

                    .scrollToggleBtn {
                        display: flex;
                        align-items: center;
                        justify-content: center;
                    }
                }

                .musCard {
                    text-align: left;
                    right: 0;
                    display: inline-block;
                    margin-bottom: calc(var(--margin) * 1px);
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
