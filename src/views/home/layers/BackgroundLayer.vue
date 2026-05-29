<script setup lang="ts">
import { computed, ref, onMounted, watch, reactive, watchEffect, onUnmounted } from 'vue'
import { BingRequest, getBingWallpapers } from '@/api/background/bingService'
import { useBackgroundStore, Wallpaper } from '@/store/modules/BackgroundStore'
import { storeToRefs } from 'pinia'
import dayjs from 'dayjs'
import { ApiResponse } from '@/utils/request'
import { getRandomWallpaper } from '@/api/background'
import { message } from 'ant-design-vue'
import { resolveResourceUrl } from '@/utils/resource-url-utils'

const defaultBackground: Wallpaper = {
    type: 2,
    url: './animated-bilgewater.webm',
    poster: 'https://game.gtimg.cn/images/lol/universe/v1/assets/blt8efd86a20a7fc6ca-bilgewater_splash.jpg',
    title: '比尔吉沃特',
    titleLink: 'https://yz.lol.qq.com/zh_CN/region/bilgewater/',
    copyright: '英雄联盟',
    copyrightLink: 'https://lol.qq.com/',
    description:
        '在远离大陆的蓝焰群岛边缘，坐落着独一无二的港城比尔吉沃特。海蛇猎人、码头帮派和走私偷运者从已知世界的四面八方来到这里安家落户。在这里，富可敌国或是家破人亡都只在转瞬之间。对于那些逃避审判、债务和迫害的人，这个城市能让他们重获新生，因为在比尔吉沃特的蜿蜒街路上，没人会在乎你的过去。话虽如此，每当拂晓之际，粗心大意之人都会漂在港湾中，钱袋空空，喉头见血......\n'
}

const backgroundStore = useBackgroundStore()
const {
    background,
    isVideoPlay,
    isPreviewVisible,
    previewPicUrl,
    backgroundExpire,
    spinning,
    backgroundMaskOpacity,
    isDailyBackground,
    backgroundSourceSelectedList
} = storeToRefs(backgroundStore)

// 背景视频元素
const backgroundVideoRef = ref<HTMLVideoElement | null>(null)
const backgroundUrl = computed(() => resolveResourceUrl(background.value?.url))
const backgroundPosterUrl = computed(() => resolveResourceUrl(background.value?.poster))
const previewResourceUrl = computed(() => resolveResourceUrl(previewPicUrl.value))

const handleMediaLoad = () => {
    spinning.value = false

    if (background.value.type === 2) {
        isVideoPlay.value = true
    }
}

const handleError = (wallpaperType: number) => {
    spinning.value = false

    if (background.value.type === wallpaperType) {
        message.error(`${background.value.title} 壁纸加载失败`)
        backgroundStore.setBackground(defaultBackground)
    }
}

const getBingRandomBackground = () => {
    const req: BingRequest = {
        format: 'js',
        idx: -1,
        n: 1,
        uhd: 1
    }

    getBingWallpapers(req)
        .then((res: ApiResponse<Wallpaper[]>) => {
            background.value = res.data.length > 0 ? res.data[0] : defaultBackground
        })
        .catch(() => {
            background.value = defaultBackground
        })
}

const getRandomBackground = () => {
    getRandomWallpaper({ sourceList: backgroundSourceSelectedList.value.join(',') })
        .then((res) => {
            backgroundStore.setBackground(res.data)
        })
        .catch(() => {
            backgroundStore.setBackground(defaultBackground)
        })
}

const setExpiration = () => {
    const endOfDayTimestamp = dayjs(new Date()).endOf('day').valueOf()
    backgroundStore.setBackgroundExpire(endOfDayTimestamp)
}

// 辅助函数：判断是否仅选择了必应壁纸源
const isOnlyBingSourceSelected = () => {
    return (
        backgroundSourceSelectedList.value.length === 1 &&
        backgroundSourceSelectedList.value[0] === 2
    )
}

const initBackground = () => {
    if (!isDailyBackground.value && !background.value) {
        backgroundStore.setBackground(defaultBackground)
        return
    }

    if (!isDailyBackground.value) {
        return
    }

    if (!background.value || backgroundExpire.value !== -1) {
        const nowTimestamp = Date.now()

        if (backgroundExpire.value < nowTimestamp) {
            if (isOnlyBingSourceSelected()) {
                // 获取必应壁纸
                getBingRandomBackground()
            } else {
                getRandomBackground()
            }

            setExpiration()
        }
    }
}

const fetchBingBackground = async () => {
    const req: BingRequest = { format: 'js', idx: -1, n: 1, uhd: 1 }
    try {
        const res = await getBingWallpapers(req)
        const bg = res.data.length > 0 ? res.data[0] : defaultBackground
        backgroundStore.setBackground(bg)
    } catch {
        backgroundStore.setBackground(defaultBackground)
    }
    backgroundStore.setBackgroundExpire(dayjs().endOf('day').valueOf())
}

const initBackgroundVideo = () => {
    // 监听视频播放状态
    backgroundVideoRef.value?.addEventListener('play', () => {
        if (isVideoPlay.value !== undefined) {
            isVideoPlay.value = true
        }
    })
    backgroundVideoRef.value?.addEventListener('pause', () => {
        if (isVideoPlay.value !== undefined) {
            isVideoPlay.value = false
        }
    })
}

const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
        backgroundVideoRef.value?.play()
    } else {
        backgroundVideoRef.value?.pause()
    }
}

const previewState = reactive({
    visible: isPreviewVisible.value,
    onVisibleChange: (vis) => {
        previewState.visible = vis
        backgroundStore.setIsPreviewVisible(vis)
    }
})

watchEffect(() => {
    if (isPreviewVisible.value !== undefined) {
        if (background.value.type === 1) {
            previewState.visible = isPreviewVisible.value
        } else if (isPreviewVisible.value) {
            // backgroundVideoRef.value?.requestFullscreen()
        }
    }

    if (backgroundVideoRef.value && isVideoPlay.value !== undefined) {
        if (isVideoPlay.value) {
            backgroundVideoRef.value.play()
        } else {
            backgroundVideoRef.value.pause()
        }
    }
})

onMounted(() => {
    initBackground()

    initBackgroundVideo()

    document.addEventListener('visibilitychange', handleVisibilityChange)
})

onUnmounted(() => {
    document.removeEventListener('visibilitychange', handleVisibilityChange)
})
</script>

<template>
    <div class="background-container" v-if="background" :style="{ opacity: backgroundMaskOpacity }">
        <a-spin
            :spinning="spinning"
            wrapperClassName="bgSpin"
            size="large"
            :tip="`${background.title} 加载中...`"
        >
            <div class="media-wrapper backgroundMask">
                <img
                    v-if="background.type === 1"
                    :src="backgroundUrl"
                    :alt="background.title"
                    @load="handleMediaLoad"
                    @error="handleError(1)"
                    referrerpolicy="no-referrer"
                    class="background-image"
                />
                <video
                    v-if="background.type === 2"
                    ref="backgroundVideoRef"
                    :src="backgroundUrl"
                    :poster="backgroundPosterUrl"
                    @loadedmetadata="handleMediaLoad"
                    @error="handleError(2)"
                    muted
                    loop
                    autoplay
                    playsinline
                    webkit-playsinline
                    class="background-video"
                ></video>
            </div>
        </a-spin>
        <a-image class="previewContainer" :preview="previewState" :src="previewResourceUrl" />
    </div>
</template>

<style scoped lang="scss">
.background-container {
    width: 100vw;
    height: 100vh;
    left: 0;
    top: 0;
    position: absolute;
    overflow: hidden;

    :deep(.ant-spin) {
        min-height: 100vh;
        z-index: 1 !important;
    }

    .media-wrapper {
        position: relative;
        min-height: 100vh;

        .background-image,
        .background-video {
            position: absolute;
            top: 0;
            left: 0;
            object-fit: cover;
            width: 100%;
            height: 100%;
        }
    }

    .backgroundMask {
        background: #555;
        height: 100%;
        width: 100%;
        opacity: 1;
    }

    .previewContainer {
        display: none;
    }
}
</style>
