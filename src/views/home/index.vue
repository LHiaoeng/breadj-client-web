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
import { SettingOutlined } from '@ant-design/icons-vue'
import SearchBox from '@/views/home/component/SearchBox.vue'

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
    <div class="hp_app">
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
        <div class="hp_body">
            <Background />
            <div class="mainLayout" v-show="isShowMainLayout">
                <!--            <div class="overlayGradient"></div>-->
                <div class="hp_top_cover_container">
                    <div class="hp_top_cover">
                        <!--                <video-->
                        <!--                    src="https://oss.breadj.com/lol/video/OmegaSquad/animated-teemo-omegasquad.webm"-->
                        <!--                    autoplay-->
                        <!--                    loop-->
                        <!--                    muted-->
                        <!--                    class="background-video"-->
                        <!--                ></video>-->
                        <!--                    <div class="hp_top_cover_dim" style="opacity: 0.419287"></div>-->
                    </div>
                </div>
                <div class="hp_cont">
                    <!--                <Header class="header" />-->
                    <header class="header">
                        <!--        <div class="hp_media_container_gradient"></div>-->
                        <!--        <div class="shaders"><div class="bottom"></div></div>-->
                        <!--        <div-->
                        <!--            class="img_cont"-->
                        <!--            style="-->
                        <!--                background-image: url('https://www.bing.com/th?id=OHR.LionCubs_ZH-CN8538754038_1920x1080.webp&qlt=50');-->
                        <!--                display: block;-->
                        <!--            "-->
                        <!--        >-->
                        <!--            <div class="hp_top_cover_dim" style="opacity: 0" data-priority="2"></div>-->
                        <!--        </div>-->
                        <a-flex class="headerEnd">
                            <a-button type="text" size="small"><SettingOutlined /></a-button>
                        </a-flex>
                    </header>
                    <SearchBox class="searchBox" />
                </div>

                <FloatButtonGroup class="floatButtonGroup" :vertical="true" />
            </div>
            <Content />
        </div>
    </div>
</template>

<style scoped lang="scss">
.hp_app {
    height: 100%;

    .hp_body {
        min-width: 768px;
        min-height: 360px;
        background-color: #555;

        .hp_cont {
            height: 100%;
            width: 80%;
            margin: auto;
            position: relative;
        }
    }

    .searchBox {
    }

    .mainLayout {
        //display: flex;
        //flex-direction: column;
        min-width: 768px;
        min-height: 360px;
        background-color: #555;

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

        .hp_top_cover_container {
            overflow: hidden;
            position: fixed;
            top: 0;
            height: 194px;
            z-index: 2;
            width: 100%;

            .hp_top_cover {
                top: 0;
                left: 0;
                width: 100%;
                height: 100vh;
                z-index: 2;
                //background-position: center;
                //background-size: cover;

                .background-video {
                    //position: absolute;
                    //top: 0;
                    //left: 0;
                    object-fit: cover;
                    width: 100%;
                    height: 100%;
                }

                .hp_top_cover_dim {
                    background: #555;
                    height: 100%;
                    width: 100%;
                    opacity: 0;
                }
            }
        }

        .hp_cont {
            width: 80%;
            margin: auto;
            position: relative;
            height: 100%;

            .header {
                min-height: 64px;
                display: flex;
                position: fixed;
                width: 80%;
                min-width: 614.4px;
                height: 5vh;
                z-index: 3;
            }
        }

        .content {
            //position: relative;
            //flex: 1;
            //width: 100%;

            display: block;
            top: calc(5vh + 9.0625rem);
            min-width: 768px;
            overflow: hidden;
            width: 100%;
            bottom: 0;
            position: absolute;
        }

        .floatButtonGroup {
            position: fixed;
            bottom: 7px;
            right: 12px;
            z-index: 100;
            transition: opacity 0.2s ease 0s;
        }
    }
}
</style>
