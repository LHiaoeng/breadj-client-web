<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
    PlayCircleOutlined,
    PauseCircleOutlined,
    PictureOutlined,
    ArrowsAltOutlined,
    ShrinkOutlined,
    DownloadOutlined,
    EyeOutlined,
    ReloadOutlined,
    InfoOutlined,
    SoundOutlined,
    LeftOutlined,
    RightOutlined
} from '@ant-design/icons-vue'
import { useBackgroundStore } from '@/store/modules/BackgroundStore'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'
import { storeToRefs } from 'pinia'
import {
    getRandomWallpaper,
    getNextWallpaper,
    getPreviousWallpaper,
    WallpaperPageRequest
} from '@/api/background'
import CopyrightUrl from '@/components/common/CopyrightUrl.vue'
import ExportOutUrl from '@/components/common/ExportOutUrl.vue'
import { theme } from 'ant-design-vue'

const { useToken } = theme
const { token } = useToken()

const themeVariables = computed(() => {
    return {
        '--colorBgContainer': token.value.colorBgContainer,
        '--borderRadiusLG': token.value.borderRadiusLG,
        '--padding': token.value.padding
    }
})

defineProps<{
    vertical?: {
        type: boolean
        default: false
    }
    justify?: {
        type: String
        default: 'normal'
    }
}>()

type SizeType = 'small' | 'middle' | 'large' | undefined

const btnSize = ref<SizeType | 'customize'>('middle')

const store = useBackgroundStore()
const mainLayoutStore = useMainLayoutStore()
const {
    isVideoPlay,
    background,
    backgroundModalOpen,
    backgroundSourceSelectedList,
    backgroundTypeSelectedList
} = storeToRefs(store)
const { isShowMainLayout } = storeToRefs(mainLayoutStore)

const togglePlayPause = () => {
    isVideoPlay.value = !isVideoPlay.value
}

const toggleOverlay = () => {
    isShowMainLayout.value = !isShowMainLayout.value
}

const getPlayPauseIcon = () => (isVideoPlay.value ? PauseCircleOutlined : PlayCircleOutlined)
const getBackgroundShowIcon = () => (isShowMainLayout.value ? ArrowsAltOutlined : ShrinkOutlined)

const showModal = () => {
    backgroundModalOpen.value = true
}

const setPreviewVisible = (value: boolean) => {
    store.setIsPreviewVisible(value)
    store.setPreviewPicUrl(background.value.url)
}

// 解析文件名和格式的函数
function parseFileNameAndExtension(url: string) {
    const parts = url.split('/')
    const fileNameWithExtension = parts[parts.length - 1]
    const fileNameParts = fileNameWithExtension.split('.')
    const fileName = fileNameParts.slice(0, -1).join('.')
    const extension = fileNameParts[fileNameParts.length - 1]
    return { fileName, extension }
}

// 下载文件的函数
function downloadFile() {
    const { url, title } = background.value
    const { fileName, extension } = parseFileNameAndExtension(url)
    const link = document.createElement('a')
    link.href = url
    link.download = `${title || fileName}.${extension}`

    // 判断是否同源，不同源则在新标签页中打开资源
    if (
        /^(http|https):\/\/.*/.test(url as string) &&
        window.location.origin !== new URL(url).origin
    ) {
        window.open(url, '_blank')
    } else {
        link.click()
    }
}

// 辅助函数：将背景源和类型列表添加到请求参数中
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

const getDescriptionAudio = (description: string) => {
    if (!description) return

    const audio = new Audio(
        `https://dds.dui.ai/runtime/v1/synthesize?voiceId=qiumum_0gushi&text=${description}&speed=1&volume=50&audioType=wav`
    )
    audio.play()
}

onMounted(() => {})
</script>

<template>
    <div class="container" :style="themeVariables">
        <a-space :size="0">
            <a-button
                :size="btnSize"
                v-if="background.type === 1"
                type="text"
                title="预览背景"
                @click="() => setPreviewVisible(true)"
                ><EyeOutlined
            /></a-button>
            <a-button
                :size="btnSize"
                type="text"
                @click="togglePlayPause"
                :title="isVideoPlay ? '暂停视频' : '播放背景'"
                v-if="background.type === 2"
            >
                <component :is="getPlayPauseIcon()" />
            </a-button>
            <a-button :size="btnSize" type="text" title="下载背景" @click="downloadFile"
                ><DownloadOutlined
            /></a-button>
            <a-button :size="btnSize" type="text" title="上一张背景" @click="previousBackground"
                ><LeftOutlined />
            </a-button>
            <a-button :size="btnSize" type="text" title="下一张背景" @click="nextBackground"
                ><RightOutlined />
            </a-button>
            <a-button :size="btnSize" type="text" title="随机背景" @click="randomBackground"
                ><ReloadOutlined />
            </a-button>
            <a-tooltip placement="top">
                <template #title>
                    <div class="museumCardCreditsContainer">
                        <div class="museumCardTitleContainer">
                            <export-out-url
                                class="museumCardTitle"
                                :content="background.title"
                                :link="background.titleLink"
                            />
                            <p class="museumCardCredits backgroundGallery">
                                {{ background.description }}
                                <SoundOutlined
                                    v-if="background.description"
                                    @click="getDescriptionAudio(background.description)"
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
                <a-button :size="btnSize" type="text" title="背景详情"><InfoOutlined /></a-button>
            </a-tooltip>

            <a-button :size="btnSize" type="text" title="编辑背景" @click="showModal"
                ><PictureOutlined
            /></a-button>
            <!--            <a-button :size="btnSize" type="text" title="展开背景" @click="toggleOverlay"-->
            <!--                ><component :is="getBackgroundShowIcon()"-->
            <!--            /></a-button>-->
        </a-space>
    </div>
</template>

<style scoped lang="scss">
.container {
    background: var(--colorBgContainer);
    border-radius: calc(var(--borderRadiusLG) * 1px);
}

.hideComponent {
    display: none;
}

.museumCardCreditsContainer {
    border-bottom: 1px solid transparent;
    border-radius: 4px;
    font-family: inherit;
    font-size: 12px;
    font-weight: 400;
    margin-bottom: 10px;

    .museumCardTitleContainer {
        .museumCardTitle {
            display: inline-block;
            color: rgb(255, 255, 255);
            font-family: inherit;
            font-size: 20px;
            font-weight: 400;
            line-height: 24px;
            margin: 4px 0;
            text-decoration: none;
        }

        .museumCardCredits {
            color: rgba(255, 255, 255, 0.54);
            font-size: 13px;
            margin: 10px 0 12px !important;
        }
    }

    .copyrightContainer {
        color: rgba(255, 255, 255, 0.54);
    }
}
</style>
