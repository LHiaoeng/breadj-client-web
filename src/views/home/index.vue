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
import { MenuOutlined } from '@ant-design/icons-vue'
import SearchBox from '@/views/home/component/SearchBox.vue'
import { ref } from 'vue'
import SettingDrawer from '@/components/SettingDrawer'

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

const settingDrawerRef = ref(null)

const showSettingDrawer = () => {
    settingDrawerRef.value.open = true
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
        <SettingDrawer ref="settingDrawerRef" />
        <div class="hp_body">
            <Background />
            <div class="mainLayout" v-show="isShowMainLayout">
                <div class="hp_top_cover_container">
                    <div class="hp_top_cover"></div>
                </div>
                <div class="hp_cont">
                    <header class="header">
                        <a-flex class="headerStart"> </a-flex>

                        <a-flex class="headerEnd" justify="center">
                            <a-button type="text" @click="showSettingDrawer"
                                ><MenuOutlined
                            /></a-button>
                        </a-flex>
                    </header>
                    <SearchBox class="searchBox" />
                </div>
            </div>
            <Content />
        </div>
    </div>
</template>

<style scoped lang="scss">
.hp_app {
    .hp_body {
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
        .overlayGradient {
            width: 100%;
            height: 100%;
            position: fixed;
            top: 0;
        }

        .hp_top_cover_container {
            overflow: hidden;
            position: fixed;
            top: 0;
            height: 200px;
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
                display: flex;
                //justify-content: space-between;
                justify-content: flex-end;
                align-items: center;

                width: 100%;
                height: 5vh;

                position: fixed;
                top: 0;
                left: 0;
                z-index: 3;
                padding: 0 24px;

                .headerStart {
                }

                .headerEnd {
                }
            }
        }

        .content {
            display: block;
            top: 200px;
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
