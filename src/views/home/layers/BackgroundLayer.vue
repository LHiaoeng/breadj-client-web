<script setup lang="ts">
import { computed, h, onMounted, onUnmounted, ref, watchEffect } from 'vue'
import { storeToRefs } from 'pinia'
import dayjs from 'dayjs'
import { message } from 'antdv-next'
import type { ImagePreviewConfig } from 'antdv-next'
import { BingRequest, getBingWallpapers } from '@/api/background/bingService'
import { useBackgroundStore, Wallpaper } from '@/store/modules/BackgroundStore'
import { ApiResponse } from '@/utils/request'
import { getRandomWallpaper } from '@/api/background'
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
    previewMedia,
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
const previewUrl = computed(() => resolveResourceUrl(previewMedia.value?.url))
const previewPosterUrl = computed(() => resolveResourceUrl(previewMedia.value?.poster))
const isPreviewVideo = computed(() => previewMedia.value?.type === 2)
const previewImageSrc = computed(() =>
    isPreviewVideo.value ? previewPosterUrl.value || previewUrl.value : previewUrl.value
)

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

const previewConfig = computed<ImagePreviewConfig>(() => ({
    open: isPreviewVisible.value,
    onOpenChange: (open: boolean) => {
        if (!open) {
            backgroundStore.closePreview()
        }
    },
    imageRender: (originalNode) => {
        if (isPreviewVisible.value && isPreviewVideo.value && previewUrl.value) {
            return h('video', {
                key: previewUrl.value,
                src: previewUrl.value,
                poster: previewPosterUrl.value || undefined,
                controls: true,
                autoplay: true,
                loop: true,
                playsinline: true,
                'webkit-playsinline': true,
                style: {
                    maxWidth: '92vw',
                    maxHeight: '82dvh',
                    borderRadius: '8px',
                    backgroundColor: '#000',
                    outline: 'none'
                }
            })
        }
        return originalNode
    },
    actionsRender: (originalNode) => (isPreviewVideo.value ? null : originalNode)
}))

watchEffect(() => {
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
    <div v-if="background" class="background-container" :style="{ opacity: backgroundMaskOpacity }">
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
        <a-image class="previewContainer" :preview="previewConfig" :src="previewImageSrc" />
    </div>
</template>

<style scoped lang="scss">
.background-container {
    position: absolute;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    height: 100dvh;
    overflow: hidden;

    :deep(.ant-spin) {
        z-index: 1 !important;
        min-height: 100vh;
        min-height: 100dvh;
    }

    .media-wrapper {
        position: relative;
        min-height: 100vh;
        min-height: 100dvh;

        .background-image,
        .background-video {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
    }

    .backgroundMask {
        width: 100%;
        height: 100%;
        background: #555;
        opacity: 1;
    }

    .previewContainer {
        display: none;
    }
}
</style>
