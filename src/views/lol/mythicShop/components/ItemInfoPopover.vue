<template>
    <a-popover
        :title="`“${item.shopItemName}”商品信息`"
        @openChange="handlePopoverChange"
        trigger="click"
        :overlayInnerStyle="overlayInnerStyle"
    >
        <template #content>
            <a-spin :spinning="isLoading">
                <div class="item-info-popover">
                    <div v-if="item.isChromas === '1' && tencentChromasInfo">
                        <a-tabs>
                            <a-tab-pane key="1" tab="同系列炫彩">
                                <div class="chromas-container">
                                    <a-row :gutter="[16, 8]">
                                        <!-- 基础炫彩项 -->
                                        <a-col :xs="12" :sm="12" :md="8" :lg="6" :xl="6">
                                            <a-popover trigger="hover" :title="pbeBaseInfo.name">
                                                <template #content>
                                                    <span
                                                        v-if="pbeBaseInfo?.descriptions?.length > 0"
                                                    >
                                                        {{
                                                            pbeBaseInfo.descriptions[0].description
                                                        }}
                                                    </span>
                                                </template>
                                                <div class="chroma-image-container">
                                                    <img
                                                        :src="
                                                            getChromaImageUrl(
                                                                pbeBaseInfo.contentId,
                                                                false
                                                            )
                                                        "
                                                        @click="
                                                            previewImage(
                                                                pbeBaseInfo.contentId,
                                                                false
                                                            )
                                                        "
                                                        class="chroma-image current-chroma"
                                                        :alt="pbeBaseInfo.name"
                                                    />
                                                </div>
                                            </a-popover>
                                        </a-col>

                                        <!-- 同系列炫彩项（臻彩项在前） -->
                                        <a-col
                                            :xs="12"
                                            :sm="12"
                                            :md="8"
                                            :lg="6"
                                            :xl="6"
                                            v-for="(chroma, index) in orderedChromasList"
                                            :key="chroma.contentId"
                                        >
                                            <a-popover
                                                trigger="hover"
                                                :title="`${chroma.name}${
                                                    chroma.prestigeChromasTagName
                                                        ? `（${chroma.prestigeChromasTagName}）`
                                                        : ''
                                                }`"
                                            >
                                                <template #content>
                                                    <span v-if="chroma?.descriptions?.length > 0">
                                                        {{ chroma.descriptions[0].description }}
                                                    </span>
                                                </template>
                                                <div class="chroma-image-container default-chroma">
                                                    <img
                                                        :src="
                                                            getChromaImageUrl(
                                                                chroma.contentId,
                                                                false
                                                            )
                                                        "
                                                        @click="
                                                            previewImage(
                                                                chroma.contentId,
                                                                chroma.isTencentChroma
                                                            )
                                                        "
                                                        class="chroma-image"
                                                        :alt="chroma.name"
                                                    />

                                                    <img
                                                        v-if="
                                                            chroma.isTencentChroma &&
                                                            chroma.prestigeChromasTagImgUrl
                                                        "
                                                        :src="chroma.prestigeChromasTagImgUrl"
                                                        class="tencent-badge"
                                                    />
                                                </div>
                                            </a-popover>
                                        </a-col>
                                    </a-row>
                                </div>
                            </a-tab-pane>
                        </a-tabs>
                    </div>
                    <div v-else-if="itemInfo">
                        <div>
                            <strong>商品名称：</strong>
                            <span>{{ itemInfo.name }}</span>
                        </div>
                        <div>
                            <strong>商品类型：</strong>
                            <span>{{ itemInfo.category }}</span>
                        </div>
                        <div>
                            <strong>价格：</strong>
                            <span>{{ itemInfo.price }} {{ itemInfo.currency }}</span>
                        </div>
                    </div>
                    <div v-else>暂无详细信息</div>
                </div>
            </a-spin>
        </template>
        <info-circle-outlined key="info" title="信息" />
    </a-popover>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { InfoCircleOutlined } from '@ant-design/icons-vue'
import type { Item } from '@/utils/mythicShopUtils'
import type { ChromasVO } from '@/types/lol/chromas_vo.d'

const props = defineProps<{
    item: Item
    tencentChromasInfo?: ChromasVO
    tencentChromasLoading?: boolean
    itemInfo?: any
    itemInfoLoading?: boolean
    fetchItemInfo: (item: Item) => void
    setImgVisible?: (visible: boolean, url?: string) => void
}>()

const emit = defineEmits<{
    (e: 'popoverChange', visible: boolean): void
}>()

// 计算弹出框的样式，使其在不同设备上有不同的尺寸
const overlayInnerStyle = computed(() => {
    // 在小屏幕设备上使用较小的尺寸
    if (window.innerWidth < 576) {
        return {
            width: '100vw',
            height: 'auto',
            'max-height': '70vh',
            'overflow-y': 'auto'
        }
    }
    // 在中等屏幕设备上使用中等尺寸
    if (window.innerWidth < 992) {
        return {
            width: '100vw',
            height: 'auto',
            'max-height': '70vh',
            'overflow-y': 'auto'
        }
    }
    // 在大屏幕设备上使用原始尺寸
    return {
        width: '600px',
        height: 'auto',
        'max-height': '270px',
        'overflow-y': 'auto'
    }
})

const hasSameSeriesTencentChromas = computed(() => {
    return (
        props.tencentChromasInfo &&
        props.tencentChromasInfo.sameSeriesTencentChromasList &&
        props.tencentChromasInfo.sameSeriesTencentChromasList.length > 0
    )
})

const pbeBaseInfo = computed(() => {
    return props.tencentChromasInfo?.pbeBaseInfo || null
})

const sameSeriesChromasList = computed(() => {
    return props.tencentChromasInfo?.sameSkinLineChromasList || []
})

const sameSeriesTencentChromasList = computed(() => {
    return props.tencentChromasInfo?.sameSeriesTencentChromasList || []
})

// 排序后的炫彩列表（将同系列中的臻彩项移到前面）
const orderedChromasList = computed(() => {
    // 创建一个集合来标识哪些是臻彩炫彩（使用contentId进行匹配）
    const tencentChromaIds = new Set()
    if (hasSameSeriesTencentChromas.value) {
        sameSeriesTencentChromasList.value.forEach((chroma) => {
            tencentChromaIds.add(chroma.instanceId)
        })
    }

    // 将同系列炫彩分成两部分：臻彩项和其他项
    const tencentChromas = []
    const regularChromas = []

    sameSeriesChromasList.value.forEach((chroma) => {
        if (tencentChromaIds.has(chroma.contentId)) {
            const prestigeChroma = sameSeriesTencentChromasList.value.find(
                (tencentChroma) => tencentChroma.instanceId === chroma.contentId
            )

            // 标记为臻彩并添加到臻彩列表
            tencentChromas.push({
                ...chroma,
                isTencentChroma: true,
                prestigeChromasTagImgUrl: prestigeChroma?.prestigeChromasTagImgUrl,
                prestigeChromasTagName: prestigeChroma?.prestigeChromasTagName
            })
        } else {
            // 添加到普通炫彩列表
            regularChromas.push({
                ...chroma,
                isTencentChroma: false
            })
        }
    })

    // 返回合并后的列表，臻彩在前，普通炫彩在后
    return [...tencentChromas, ...regularChromas]
})

const getChromaImageUrl = (instanceId: string, isTencentChroma: boolean = false) => {
    if (isTencentChroma) {
        return `https://game.gtimg.cn/images/lol/act/a20230715chromahub/skin/site3-${instanceId}.jpg`
    }
    return `https://game.gtimg.cn/images/lol/act/img/skinloading/${instanceId}.png`
}

const previewImage = (instanceId: string, isTencentChroma: boolean = false) => {
    if (props.setImgVisible) {
        const url = getChromaImageUrl(instanceId, isTencentChroma)
        props.setImgVisible(true, url)
    }
}

const isLoading = computed(() => {
    if (props.item.isChromas === '1') {
        return props.tencentChromasLoading
    }
    return props.itemInfoLoading
})

const handlePopoverChange = (visible: boolean) => {
    emit('popoverChange', visible)
    if (visible) {
        props.fetchItemInfo(props.item)
    }
}
</script>

<style scoped lang="scss">
.item-info-popover {
    width: 100%;
}

.chroma-image-container {
    position: relative;
    display: inline-block;
}

.chroma-image {
    display: block;
    width: 100%;
    height: auto;
    object-fit: contain;
    cursor: pointer;
    position: relative;
    border-radius: 4px;
}

.default-chroma {
    border: 1px dashed #d4af37;
}

.current-chroma {
    border: 1px solid #d4af37;
}

.chroma-image:hover {
    border: var(--primaryColor) solid 1px;
}

.tencent-chroma {
    border: 2px solid gold !important;
}

.tencent-badge {
    position: absolute;
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
    width: 80%;
    height: auto;
}
</style>
