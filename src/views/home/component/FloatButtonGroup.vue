<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useBreakpoint } from 'antdv-next'
import type { SizeType } from 'antdv-next'
import {
    PlayCircleOutlined,
    PauseCircleOutlined,
    PictureOutlined,
    DownloadOutlined,
    EyeOutlined,
    ReloadOutlined,
    InfoOutlined,
    LeftOutlined,
    RightOutlined
} from '@antdv-next/icons'
import { useBackgroundStore } from '@/store/modules/BackgroundStore'
import {
    getRandomWallpaper,
    getNextWallpaper,
    getPreviousWallpaper,
    WallpaperPageRequest
} from '@/api/background'
import CopyrightUrl from '@/components/common/CopyrightUrl.vue'
import ExportOutUrl from '@/components/common/ExportOutUrl.vue'
import TTSAudio from '@/components/TTSAudio'
import { resolveResourceUrl } from '@/utils/resource-url-utils'

const screens = useBreakpoint()
const isMobile = computed(() => !screens.value.md)
const btnSize = computed<SizeType>(() => (isMobile.value ? 'small' : 'middle'))
const popoverTrigger = computed(() => (isMobile.value ? ['click'] : ['hover', 'click']))
const infoPopoverPlacement = computed(() => (isMobile.value ? 'top' : 'topRight'))
const infoPopoverStyles = computed(() => ({
    root: {
        width: isMobile.value ? 'calc(100vw - 24px)' : undefined,
        maxWidth: isMobile.value ? 'calc(100vw - 24px)' : '360px'
    }
}))

const store = useBackgroundStore()
const {
    isVideoPlay,
    background,
    backgroundModalOpen,
    backgroundSourceSelectedList,
    backgroundTypeSelectedList
} = storeToRefs(store)

const togglePlayPause = () => {
    isVideoPlay.value = !isVideoPlay.value
}

const getPlayPauseIcon = () => (isVideoPlay.value ? PauseCircleOutlined : PlayCircleOutlined)

const showModal = () => {
    backgroundModalOpen.value = true
}

const previewBackground = () => {
    store.openPreview(background.value)
}

function parseFileNameAndExtension(url: string) {
    const parts = resolveResourceUrl(url).split('/')
    const fileNameWithExtension = parts[parts.length - 1]
    const fileNameParts = fileNameWithExtension.split('.')
    const fileName = fileNameParts.slice(0, -1).join('.')
    const extension = fileNameParts[fileNameParts.length - 1]
    return { fileName, extension }
}

function downloadFile() {
    const { url, title } = background.value
    const downloadUrl = resolveResourceUrl(url)
    const { fileName, extension } = parseFileNameAndExtension(downloadUrl)
    const link = document.createElement('a')
    link.href = downloadUrl
    link.download = `${title || fileName}.${extension}`

    if (
        /^(http|https):\/\/.*/.test(downloadUrl as string) &&
        window.location.origin !== new URL(downloadUrl).origin
    ) {
        window.open(downloadUrl, '_blank')
    } else {
        link.click()
    }
}

function enhanceRequest(req: WallpaperPageRequest): WallpaperPageRequest {
    return {
        ...req,
        sourceList: req.sourceList || backgroundSourceSelectedList.value.join(','),
        typeList: req.typeList || backgroundTypeSelectedList.value.join(',')
    }
}

const randomBackground = () => {
    getRandomWallpaper(enhanceRequest({})).then((res) => {
        store.setBackground(res.data)
    })
}

const nextBackground = () => {
    getNextWallpaper(enhanceRequest({ id: background.value.id })).then((res) => {
        store.setBackground(res.data)
    })
}

const previousBackground = () => {
    getPreviousWallpaper(enhanceRequest({ id: background.value.id })).then((res) => {
        store.setBackground(res.data)
    })
}
</script>

<template>
    <div class="container">
        <a-space :size="0" class="controls-space">
            <a-button
                v-if="background.url"
                :size="btnSize"
                type="text"
                title="预览背景"
                aria-label="预览背景"
                @click="previewBackground"
            >
                <EyeOutlined />
            </a-button>
            <a-button
                v-if="background.type === 2"
                :size="btnSize"
                type="text"
                :title="isVideoPlay ? '暂停视频' : '播放背景'"
                :aria-label="isVideoPlay ? '暂停视频' : '播放背景'"
                @click="togglePlayPause"
            >
                <component :is="getPlayPauseIcon()" />
            </a-button>
            <a-button
                :size="btnSize"
                type="text"
                title="下载背景"
                aria-label="下载背景"
                @click="downloadFile"
            >
                <DownloadOutlined />
            </a-button>
            <a-button
                :size="btnSize"
                type="text"
                title="上一张背景"
                aria-label="上一张背景"
                @click="previousBackground"
            >
                <LeftOutlined />
            </a-button>
            <a-button
                :size="btnSize"
                type="text"
                title="下一张背景"
                aria-label="下一张背景"
                @click="nextBackground"
            >
                <RightOutlined />
            </a-button>
            <a-button
                :size="btnSize"
                type="text"
                title="随机背景"
                aria-label="随机背景"
                @click="randomBackground"
            >
                <ReloadOutlined />
            </a-button>
            <a-popover
                :placement="infoPopoverPlacement"
                :trigger="popoverTrigger"
                :styles="infoPopoverStyles"
            >
                <template #content>
                    <div class="museumCardCreditsContainer">
                        <div class="museumCardTitleContainer">
                            <export-out-url
                                class="museumCardTitle"
                                :content="background.title"
                                :link="background.titleLink"
                            />
                            <p class="museumCardCredits backgroundGallery">
                                {{ background.description }}
                                <TTSAudio
                                    style="margin-left: 4px"
                                    :text="background.description"
                                    :title="background.title"
                                />
                            </p>
                        </div>
                        <CopyrightUrl
                            class="copyrightContainer"
                            :copyright="background.copyright"
                            :copyright-link="background.copyrightLink"
                        />
                    </div>
                </template>
                <a-button :size="btnSize" type="text" title="背景详情" aria-label="背景详情">
                    <InfoOutlined />
                </a-button>
            </a-popover>

            <a-button
                :size="btnSize"
                type="text"
                class="customBgBtn"
                title="编辑背景"
                aria-label="编辑背景"
                @click="showModal"
            >
                <PictureOutlined />
            </a-button>
        </a-space>
    </div>
</template>

<style scoped lang="scss">
.container {
    max-width: 100%;
    overflow-x: auto;
    background: var(--colorBgContainer);
    border: 1px solid var(--colorBorderSecondary);
    border-radius: calc(var(--borderRadiusLG, 8) * 1px);
    backdrop-filter: blur(12px) saturate(140%);
    scrollbar-width: none;

    &::-webkit-scrollbar {
        display: none;
    }

    .controls-space {
        flex-wrap: nowrap;
        padding: 0 2px;
    }
}

.museumCardCreditsContainer {
    font-family: inherit;
    font-size: 12px;
    font-weight: 400;

    .museumCardTitleContainer {
        .museumCardTitle {
            display: inline-block;
            margin: 0 0 6px;
            color: var(--colorText);
            font-family: inherit;
            font-size: 15px;
            font-weight: 600;
            line-height: 1.4;
            text-decoration: none;
        }

        .museumCardCredits {
            max-height: 36dvh;
            margin: 0 0 8px !important;
            overflow-y: auto;
            color: var(--colorTextSecondary);
            font-size: 13px;
            line-height: 1.6;
            white-space: pre-wrap;
            word-break: break-word;
            overscroll-behavior: contain;
            scrollbar-width: thin;
            scrollbar-color: var(--colorBorderSecondary) transparent;
        }
    }

    .copyrightContainer {
        color: var(--colorTextSecondary);
        font-size: 12px;
    }
}

@media (max-width: 767px) {
    .container {
        :deep(.ant-btn-sm) {
            min-width: 32px;
            min-height: 32px;
        }
    }
}
</style>
