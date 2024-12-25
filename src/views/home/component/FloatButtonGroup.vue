<script setup lang="ts">
import { ref, onMounted } from 'vue'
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
    SoundOutlined
} from '@ant-design/icons-vue'
import { useBackgroundStore } from '@/store/modules/BackgroundStore'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'
import { storeToRefs } from 'pinia'
import { getRandomWallpaper } from '@/api/background'
import CopyrightUrl from '@/components/common/CopyrightUrl.vue'
import ExportOutUrl from '@/components/common/ExportOutUrl.vue'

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
const { isVideoPlay, background, backgroundModalOpen } = storeToRefs(store)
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

const randomBackground = () => {
    getRandomWallpaper({}).then((res) => {
        store.setBackground(res.data)
    })
}

const visible = ref<boolean>(false)
const setVisible = (value: boolean): void => {
    visible.value = value
}

const targetElement = ref<HTMLElement | null>(null)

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
    <div>
        <a-flex
            class="container"
            gap="small"
            :vertical="vertical"
            :justify="justify"
            ref="targetElement"
        >
            <a-button
                :size="btnSize"
                v-if="background.type === 1"
                type="text"
                title="预览背景"
                @click="() => setVisible(true)"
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
        </a-flex>
        <div class="hideComponent">
            <a-image
                :preview="{
                    visible,
                    onVisibleChange: setVisible
                }"
                :src="background.url"
            />
        </div>
    </div>
</template>

<style scoped lang="scss">
.container {
    background: rgba(0, 0, 0, 0.77);
    border-radius: 4px;
    padding: 2px;

    button {
        color: white;
        width: auto;
    }
    button:hover {
        color: white;
        background: rgba(240, 240, 240, 0.2);
    }
}

.hideComponent {
    display: none;
}

.backgroundGalleryHeading {
    font-weight: 600;
    font-size: 24px;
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
