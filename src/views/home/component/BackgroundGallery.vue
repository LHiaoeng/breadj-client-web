<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import { VideoCameraOutlined, ReloadOutlined } from '@antdv-next/icons'
import type { SelectProps } from 'antdv-next'
import { useBackgroundStore, Wallpaper } from '@/store/modules/BackgroundStore'
import useDictStore from '@/store/modules/DictStore'
import { storeToRefs } from 'pinia'
import PlaceholderImage from '@/components/common/PlaceholderImage.vue'
import {
    getWallpaperPage,
    WallpaperPageRequest,
    WallpaperPageResponse,
    incrementUsage
} from '@/api/background'
import { DictItem } from '@/api/dict'
import { debounce } from '@/utils/util'
import { getDictItemsByCode, dictConfig } from '@/config'
import { resolveResourceUrl } from '@/utils/resource-url-utils'

const props = defineProps<{
    modalOpen: boolean
}>()

const backgroundPageData = reactive<WallpaperPageResponse>({})

const backgroundStore = useBackgroundStore()
const { background } = storeToRefs(backgroundStore)
const selectedBackgroundIndex = ref(background.value.id)
const selectedBackground = ref<Wallpaper>(null)
const { backgroundSourceSelectedList } = storeToRefs(backgroundStore)

const videoRef = ref(null)

const dictStore = useDictStore()

const { sysDictList } = storeToRefs(dictStore)

if (background.value) {
    selectedBackground.value = background.value
}

const setBackground = () => {
    if (
        selectedBackground.value &&
        background.value &&
        selectedBackground.value.url === background.value.url
    ) {
        return
    }

    backgroundStore.setBackground(selectedBackground.value)

    incrementUsage(selectedBackground.value.id)
}

const previewWallpaper = () => {
    if (!selectedBackground.value) return
    backgroundStore.openPreview(selectedBackground.value)
}

const pageSizeOptions = ref<string[]>(['14', '21', '28', '42', '56'])
const currentPage = ref<number>(1)
const currentPageSize = ref<number>(14)
const keyword = ref<string>('')
const backgroundTypeList = ref<SelectProps['options']>(null)
const currentType = ref<number>(undefined)
const currentSource = ref<number>(undefined)
const backgroundSourceList = ref<SelectProps['options']>(null)
const loading = ref(false)

const wallpaperPageRequest = reactive<WallpaperPageRequest>({
    page: currentPage.value,
    size: currentPageSize.value,
    source: currentSource.value,
    type: currentType.value,
    sourceList: backgroundSourceSelectedList.value.join(','),
    title: keyword.value
})

const onTypeChange = () => {
    currentPage.value = 1
}

const filterSourceOption = (input: string, option: any) => {
    return option.label.toLowerCase().indexOf(input.toLowerCase()) >= 0
}

const onSourceChange = () => {
    currentPage.value = 1
}

const hasLoaded = ref(false)

const initGallery = debounce(() => {
    loading.value = true
    getWallpaperPage(wallpaperPageRequest)
        .then((res) => {
            Object.assign(backgroundPageData, res.data)
        })
        .finally(() => {
            loading.value = false
        })
}, 300)

const reset = () => {
    currentPage.value = 1
    currentType.value = undefined
    currentSource.value = undefined
    keyword.value = ''
    wallpaperPageRequest.title = ''
}

const reload = () => {
    currentPage.value = 1
    initGallery()
}

// 提取公共逻辑
const processDictList = (dictCode: string) => {
    let targetList: SelectProps['options'] = []
    try {
        const targetDicList: DictItem[] = getDictItemsByCode(sysDictList.value, dictCode)

        if (Array.isArray(targetDicList)) {
            targetList = targetDicList.map((item: DictItem) => ({
                value: item.value,
                label: item.name
            }))
        }
    } catch {
        return []
    }

    return targetList
}

const getBackgroundSourceList = () => {
    backgroundSourceList.value = processDictList(dictConfig.wallpaperSource.code)
}

const getBackgroundTypeList = () => {
    backgroundTypeList.value = processDictList(dictConfig.wallpaperType.code)
}

const syncWallpaperRequest = () => {
    Object.assign(wallpaperPageRequest, {
        page: currentPage.value,
        size: currentPageSize.value,
        title: keyword.value,
        type: currentType.value,
        source: currentSource.value,
        sourceList: [],
        typeList: []
    })
}

watch(
    () => props.modalOpen,
    (open) => {
        if (!open) return
        if (background.value) {
            selectedBackground.value = background.value
            selectedBackgroundIndex.value = background.value.id
        }
        if (!hasLoaded.value) {
            hasLoaded.value = true
            getBackgroundSourceList()
            getBackgroundTypeList()
            syncWallpaperRequest()
            initGallery()
        }
    },
    { immediate: true }
)

watch([currentPage, currentPageSize, keyword, currentType, currentSource], () => {
    if (!hasLoaded.value) return
    syncWallpaperRequest()
    initGallery()
})

const onShowSizeChange = () => {
    currentPage.value = 1
}

const onKeywordChange = () => {
    currentPage.value = 1
}

const getImageSrc = (wallpaper: Wallpaper) => {
    if (!wallpaper) return ''

    if (wallpaper.source === 15) {
        return `//wsrv.nl/?url=${encodeURIComponent(resolveResourceUrl(wallpaper.url))}&w=320&h=180`
    }

    return resolveResourceUrl(
        wallpaper.poster && wallpaper.poster.trim() !== '' ? wallpaper.poster : wallpaper.url
    )
}

const selectImage = (index: number) => {
    selectedBackgroundIndex.value = index
    selectedBackground.value = backgroundPageData.records.find(({ id }) => id === index)
}

const handleImageLoad = () => {
    // 图片加载成功处理函数
}
</script>

<template>
    <a-flex vertical>
        <a-flex class="previewAndInformationSection">
            <div class="previewWindow">
                <img
                    v-if="selectedBackground.type === 1"
                    class="picture"
                    id="backgroundImagePicture"
                    :src="getImageSrc(selectedBackground)"
                    @load="handleImageLoad"
                    referrerpolicy="no-referrer"
                />
                <video
                    ref="videoRef"
                    v-if="selectedBackground.type === 2"
                    class="video"
                    autoplay
                    loop
                    muted
                    :src="resolveResourceUrl(selectedBackground.url)"
                    :poster="resolveResourceUrl(selectedBackground.poster)"
                ></video>
                <div class="playbackButtonSection"></div>
            </div>
            <div class="informationSection">
                <div class="title ellipsisContent" :title="selectedBackground.title">
                    {{ selectedBackground.title }}
                </div>
                <a-typography-paragraph
                    class="attribution"
                    :ellipsis="{ rows: 3, tooltip: selectedBackground.description }"
                >
                    {{ selectedBackground.description }}
                </a-typography-paragraph>

                <div class="copyright ellipsisContent">
                    <a-space>
                        <span :title="selectedBackground.copyright"
                            >©
                            {{
                                selectedBackground.copyright &&
                                selectedBackground.copyright.startsWith('©')
                                    ? selectedBackground.copyright.substring(1)
                                    : selectedBackground.copyright
                            }}</span
                        >
                        <span v-if="selectedBackground.launchTime"
                            >发布时间：{{
                                selectedBackground.launchTime
                                    ? selectedBackground.launchTime.substring(0, 10)
                                    : '未知'
                            }}</span
                        >
                    </a-space>
                </div>
                <a-flex gap="small" class="backgroundDispositionControls">
                    <a-button type="primary" class="applyBgBtn" @click="setBackground"
                        >应用</a-button
                    >
                    <a-button type="primary" @click="previewWallpaper">预览</a-button>
                    <!--                    <a-button><LikeOutlined />赞</a-button>-->
                    <!--                    <a-button><DislikeOutlined /> 不喜欢</a-button>-->
                </a-flex>
            </div>
        </a-flex>
        <a-flex class="backgroundDisplaySettings" align="center" wrap="wrap" :gap="10">
            <span class="backgroundSectionHeading">背景</span>
            <div class="backgroundConditions">
                <a-space wrap>
                    <a-input
                        v-model:value.trim="keyword"
                        class="condition-keyword"
                        placeholder="请输入关键字"
                        allow-clear
                        @change="onKeywordChange"
                    />
                    <a-radio-group
                        @change="onTypeChange"
                        v-model:value="currentType"
                        :options="backgroundTypeList"
                        optionType="button"
                    >
                    </a-radio-group>
                    <a-select
                        v-model:value="currentSource"
                        class="condition-source"
                        show-search
                        placeholder="选择壁纸来源"
                        :options="backgroundSourceList"
                        :filter-option="filterSourceOption"
                        @change="onSourceChange"
                    ></a-select>
                    <a-button @click="reset">重置</a-button>
                    <a-button @click="reload"><ReloadOutlined /></a-button>
                </a-space>
            </div>
        </a-flex>
        <a-spin :spinning="loading">
            <div class="backgroundSelectionSection">
                <a-empty
                    style="width: 100%"
                    v-if="backgroundPageData.records && backgroundPageData.records.length === 0"
                />
                <div v-else class="background-grid">
                    <div class="wrapper" :key="item.id" v-for="item in backgroundPageData.records">
                        <a-image
                            v-bind:class="{ selected: item.id === selectedBackgroundIndex }"
                            :key="item.id"
                            :src="getImageSrc(item)"
                            :alt="item.title"
                            :width="100"
                            :height="100"
                            :preview="false"
                            @click="selectImage(item.id)"
                            @load="handleImageLoad"
                            referrerpolicy="no-referrer"
                            fallback="data:image/png;base64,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"
                        >
                            <template #placeholder>
                                <PlaceholderImage width="100" height="100" />
                            </template>
                        </a-image>
                        <a-flex justify="center" v-if="item.type === 2" class="videoIndicator">
                            <VideoCameraOutlined />
                        </a-flex>
                    </div>
                </div>

                <a-pagination
                    class="pagination"
                    v-model:current="currentPage"
                    v-model:page-size="currentPageSize"
                    :total="backgroundPageData.total"
                    v-model:page-size-options="pageSizeOptions"
                    @showSizeChange="onShowSizeChange"
                    size="small"
                    :show-total="(total, range) => `第${range[0]}-${range[1]}张，共${total}张`"
                >
                    <template #buildOptionText="props">
                        <span>{{ props.value }}张/页</span>
                    </template>
                </a-pagination>
            </div>
        </a-spin>
    </a-flex>
</template>

<style scoped lang="scss">
.ellipsisContent {
    max-width: 100%; /* 宽度自适应 */
    overflow: hidden; /* 超出部分隐藏 */
    white-space: nowrap; /* 禁止换行 */
    text-overflow: ellipsis; /* 超出部分显示省略号 */
}

.previewAndInformationSection {
    gap: 16px;

    .previewWindow {
        position: relative;
        flex: 0 0 320px;
        width: 320px;
        height: 180px;
        border-radius: calc(var(--borderRadius, 6) * 1px);

        .picture,
        .video {
            width: 100%;
            height: 100%;
            object-fit: cover;
            border-radius: calc(var(--borderRadius, 6) * 1px);
        }

        .playbackButtonSection {
            position: absolute;
            bottom: 8px;
        }
    }

    .informationSection {
        position: relative;
        display: flex;
        flex: 1;
        flex-direction: column;
        min-width: 0;

        .title {
            font-size: calc(var(--fontSizeHeading4, 16) * 1px);
            font-weight: 600;
        }

        .attribution {
            min-height: 48px;
            margin-top: 10px;
            margin-bottom: 8px;
            font-size: 12px;
        }

        .copyright {
            opacity: 0.65;

            :deep(.ant-space) {
                flex-wrap: wrap;
                font-size: 12px;
            }
        }

        .backgroundDispositionControls {
            margin-top: auto;
            padding-top: 12px;
        }
    }
}

.backgroundDisplaySettings {
    margin: 16px 0;

    .backgroundSectionHeading {
        font-size: calc(var(--fontSizeHeading4, 16) * 1px);
        font-weight: 600;
    }

    .backgroundConditions {
        margin-left: auto;

        .condition-keyword {
            width: 160px;
        }

        .condition-source {
            width: 140px;
        }
    }
}

.backgroundSelectionSection {
    width: 100%;
    padding: 16px;
    background: var(--colorBgContainer);
    border: 1px solid var(--colorBorderSecondary);
    border-radius: calc(var(--borderRadius, 6) * 1px);
    box-shadow: var(--boxShadow);

    .background-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
        gap: 10px;
        width: 100%;
    }

    .wrapper {
        position: relative;
        width: 100%;

        .videoIndicator {
            position: absolute;
            top: 4px;
            left: 4px;
            z-index: 1;
            width: 24px;
            height: 24px;
            color: white;
            background-color: rgba(0, 0, 0, 0.5);
            border-radius: 50%;
        }

        :deep(.ant-image) {
            display: block;
            width: 100% !important;
            height: auto !important;
            aspect-ratio: 1 / 1;

            img {
                width: 100%;
                height: 100%;
                object-fit: cover;
                border-radius: calc(var(--borderRadius, 6) * 1px);
            }

            img:hover {
                cursor: pointer;
            }

            img.selected {
                outline: 2px solid var(--primaryColor);
                outline-offset: -2px;
            }
        }
    }

    .pagination {
        margin-top: 14px;
        text-align: right;
    }
}

@media (max-width: 767px) {
    .previewAndInformationSection {
        flex-direction: column;
        gap: 12px;

        .previewWindow {
            flex: none;
            width: 100%;
            height: auto;
            aspect-ratio: 16 / 9;
        }

        .informationSection {
            .attribution {
                min-height: 0;
                margin-top: 6px;
            }

            .backgroundDispositionControls {
                padding-top: 10px;
            }
        }
    }

    .backgroundDisplaySettings {
        margin: 12px 0;

        .backgroundConditions {
            width: 100%;
            margin-left: 0;

            .condition-keyword,
            .condition-source {
                width: 140px;
            }
        }
    }

    .backgroundSelectionSection {
        padding: 10px;

        .background-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 8px;
        }

        .pagination {
            text-align: center;

            :deep(.ant-pagination-total-text) {
                display: none;
            }
        }
    }
}
</style>
