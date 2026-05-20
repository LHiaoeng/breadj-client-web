<template>
    <a-popover
        v-model:open="popoverVisible"
        @openChange="handlePopoverChange"
        trigger="click"
        :overlayInnerStyle="overlayInnerStyle"
        :overlayStyle="{ zIndex: 900 }"
        :overlayClassName="'item-info-overlay'"
    >
        <template #title>
            <div class="popover-title">
                <span class="popover-title-text">{{ item.shopItemName }}</span>
                <a-tag v-if="tencentChromasInfo?.tencentChromas" color="purple" class="title-tag">
                    臻彩
                </a-tag>
            </div>
        </template>
        <template #content>
            <a-spin :spinning="isLoading">
                <div class="item-info-popover">
                    <!-- 炫彩皮肤：同系列炫彩展示 -->
                    <div
                        v-if="item.isChromas === '1' && tencentChromasInfo"
                        class="chromas-section"
                    >
                        <div class="section-header">
                            <span class="section-label">同系列炫彩</span>
                            <span class="section-count">
                                {{ orderedChromasList.length + 1 }} 款
                            </span>
                        </div>

                        <div class="chromas-grid">
                            <!-- 当前商品（基础炫彩项） -->
                            <a-popover trigger="hover" :title="pbeBaseInfo.name" placement="top">
                                <template #content>
                                    <span v-if="pbeBaseInfo?.descriptions?.length > 0">
                                        {{ pbeBaseInfo.descriptions[0].description }}
                                    </span>
                                </template>
                                <div
                                    class="chroma-item current"
                                    @click="
                                        previewImage(
                                            pbeBaseInfo.contentId,
                                            tencentChromasInfo?.tencentChromas ?? false
                                        )
                                    "
                                >
                                    <div class="chroma-thumb">
                                        <img
                                            :src="
                                                getChromaImageUrl(
                                                    pbeBaseInfo.contentId,
                                                    tencentChromasInfo?.tencentChromas ?? false
                                                )
                                            "
                                            :alt="pbeBaseInfo.name"
                                            class="chroma-img"
                                        />
                                        <img
                                            v-if="
                                                tencentChromasInfo?.tencentChromas &&
                                                tencentChromasInfo?.prestigeChromasTagImgUrl
                                            "
                                            :src="tencentChromasInfo.prestigeChromasTagImgUrl"
                                            class="badge-img"
                                        />
                                        <div class="current-indicator">当前</div>
                                    </div>
                                </div>
                            </a-popover>

                            <!-- 同系列炫彩项 -->
                            <a-popover
                                v-for="chroma in orderedChromasList"
                                :key="chroma.contentId"
                                trigger="hover"
                                placement="top"
                                :title="`${chroma.name}${
                                    chroma.prestigeChromasTagName
                                        ? '（' + chroma.prestigeChromasTagName + '）'
                                        : ''
                                }`"
                            >
                                <template #content>
                                    <span v-if="chroma?.descriptions?.length > 0">
                                        {{ chroma.descriptions[0].description }}
                                    </span>
                                </template>
                                <div
                                    class="chroma-item"
                                    :class="{ 'is-tencent': chroma.isTencentChroma }"
                                    @click="previewImage(chroma.contentId, chroma.isTencentChroma)"
                                >
                                    <div class="chroma-thumb">
                                        <img
                                            :src="getChromaImageUrl(chroma.contentId, false)"
                                            :alt="chroma.name"
                                            class="chroma-img"
                                        />
                                        <img
                                            v-if="
                                                chroma.isTencentChroma &&
                                                chroma.prestigeChromasTagImgUrl
                                            "
                                            :src="chroma.prestigeChromasTagImgUrl"
                                            class="badge-img"
                                        />
                                    </div>
                                </div>
                            </a-popover>
                        </div>
                    </div>

                    <!-- 非炫彩商品信息 -->
                    <div v-else-if="itemInfo" class="info-section">
                        <div class="info-row">
                            <span class="info-label">商品名称</span>
                            <span class="info-value">{{ itemInfo.name }}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">商品类型</span>
                            <span class="info-value">{{ itemInfo.category }}</span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">价格</span>
                            <span class="info-value highlight"
                                >{{ itemInfo.price }} {{ itemInfo.currency }}</span
                            >
                        </div>
                    </div>

                    <!-- 无数据 -->
                    <a-empty v-else description="暂无详细信息" :image-style="{ height: '40px' }" />
                </div>
            </a-spin>
        </template>
        <info-circle-outlined key="info" title="信息" />
    </a-popover>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { InfoCircleOutlined } from '@ant-design/icons-vue'
import { theme } from 'ant-design-vue'
import type { ChromasVO } from '@/types/lol/chromas_vo.d'
import type { Item } from '../types'

const { useToken } = theme
const { token } = useToken()

const props = defineProps<{
    item: Item
    tencentChromasInfo?: ChromasVO
    tencentChromasLoading?: boolean
    itemInfo?: any
    itemInfoLoading?: boolean
    previewVisible?: boolean
    // eslint-disable-next-line no-unused-vars
    fetchItemInfo: (item: Item) => void
    // eslint-disable-next-line no-unused-vars
    setImgVisible?: (visible: boolean, url?: string) => void
}>()

// eslint-disable-next-line no-unused-vars
const emit = defineEmits<{
    // eslint-disable-next-line no-unused-vars
    (e: 'popoverChange', visible: boolean): void
}>()

// 响应式弹出框尺寸
const overlayInnerStyle = computed(() => {
    const baseStyle: Record<string, string> = {
        '--colorText': token.value.colorText,
        '--colorBgContainer': token.value.colorBgContainer,
        '--colorBorderSecondary': token.value.colorBorderSecondary,
        '--colorTextSecondary': token.value.colorTextSecondary,
        '--colorPrimary': token.value.colorPrimary
    }

    if (window.innerWidth < 576) {
        return {
            ...baseStyle,
            width: '92vw',
            maxHeight: '75vh',
            overflowY: 'auto',
            padding: '12px'
        }
    }
    if (window.innerWidth < 992) {
        return {
            ...baseStyle,
            width: '80vw',
            maxWidth: '560px',
            maxHeight: '70vh',
            overflowY: 'auto'
        }
    }
    return {
        ...baseStyle,
        width: '620px',
        maxHeight: '400px',
        overflowY: 'auto'
    }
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

const hasSameSeriesTencentChromas = computed(() => {
    return !!sameSeriesTencentChromasList.value?.length
})

// 排序后的炫彩列表（臻彩在前）
const orderedChromasList = computed(() => {
    const tencentChromaIds = new Set(
        hasSameSeriesTencentChromas.value
            ? sameSeriesTencentChromasList.value.map((c) => c.instanceId)
            : []
    )

    const tencentChromas: any[] = []
    const regularChromas: any[] = []

    sameSeriesChromasList.value.forEach((chroma) => {
        if (tencentChromaIds.has(chroma.contentId)) {
            const prestigeChroma = sameSeriesTencentChromasList.value.find(
                (tc) => tc.instanceId === chroma.contentId
            )
            tencentChromas.push({
                ...chroma,
                isTencentChroma: true,
                prestigeChromasTagImgUrl: prestigeChroma?.prestigeChromasTagImgUrl,
                prestigeChromasTagName: prestigeChroma?.prestigeChromasTagName
            })
        } else {
            regularChromas.push({ ...chroma, isTencentChroma: false })
        }
    })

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
        props.setImgVisible(true, getChromaImageUrl(instanceId, isTencentChroma))
    }
}

const isLoading = computed(() => {
    return props.item.isChromas === '1' ? props.tencentChromasLoading : props.itemInfoLoading
})

const popoverVisible = ref(false)
// 标记图片预览是否刚刚关闭（防止关闭动作的事件冒泡导致 popover 被关闭）
const recentlyPreviewing = ref(false)
let previewCloseTimer: number | null = null

// 监听 previewVisible 变化，关闭时设置短暂保护期
watch(
    () => props.previewVisible,
    (newVal, oldVal) => {
        if (oldVal && !newVal) {
            // 图片预览刚关闭，设置保护期
            recentlyPreviewing.value = true
            if (previewCloseTimer) clearTimeout(previewCloseTimer)
            previewCloseTimer = window.setTimeout(() => {
                recentlyPreviewing.value = false
            }, 300)
        }
    }
)

const handlePopoverChange = (visible: boolean) => {
    // 图片预览打开期间或刚关闭时，阻止 popover 被关闭
    if (!visible && (props.previewVisible || recentlyPreviewing.value)) {
        popoverVisible.value = true
        return
    }
    popoverVisible.value = visible
    emit('popoverChange', visible)
    if (visible) props.fetchItemInfo(props.item)
}
</script>

<style scoped lang="scss">
.popover-title {
    display: flex;
    align-items: center;
    gap: 8px;

    .popover-title-text {
        font-weight: 600;
        font-size: 15px;
    }

    .title-tag {
        margin: 0;
        font-size: 11px;
    }
}

.item-info-popover {
    width: 100%;
}

// ==================== 炫彩区域 ====================
.chromas-section {
    .section-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;
        padding-bottom: 8px;
        border-bottom: 1px solid var(--colorBorderSecondary, rgba(0, 0, 0, 0.06));

        .section-label {
            font-size: 14px;
            font-weight: 500;
            color: var(--colorText, rgba(0, 0, 0, 0.85));
        }

        .section-count {
            font-size: 12px;
            color: var(--colorTextSecondary, rgba(0, 0, 0, 0.45));
        }
    }
}

.chromas-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
    gap: 12px;
}

.chroma-item {
    cursor: pointer;
    border-radius: 8px;
    overflow: hidden;
    transition: transform 0.2s, box-shadow 0.2s;
    background: var(--colorBgContainer, rgba(0, 0, 0, 0.02));
    border: 1px solid var(--colorBorderSecondary, rgba(0, 0, 0, 0.06));

    &:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
        border-color: var(--colorPrimary, #1890ff);
    }

    &.current {
        border: 2px solid #d4af37;
        background: rgba(212, 175, 55, 0.06);
    }

    &.is-tencent {
        border-color: #722ed1;
        background: rgba(114, 46, 209, 0.05);

        &:hover {
            border-color: #9254de;
            box-shadow: 0 4px 12px rgba(114, 46, 209, 0.15);
        }
    }
}

.chroma-thumb {
    position: relative;
    width: 100%;
    aspect-ratio: 3 / 4;
    overflow: hidden;
    background: url('https://oss.breadj.com/lol/backgrounds/chroma_bg.png') center / cover no-repeat;

    .chroma-img {
        width: 100%;
        height: 100%;
        object-fit: contain;
        transition: transform 0.3s;
    }

    &:hover .chroma-img {
        transform: scale(1.05);
    }

    .badge-img {
        position: absolute;
        bottom: 4px;
        left: 50%;
        transform: translateX(-50%);
        width: 75%;
        height: auto;
        pointer-events: none;
    }

    .current-indicator {
        position: absolute;
        top: 4px;
        left: 4px;
        background: #d4af37;
        color: #fff;
        font-size: 10px;
        padding: 1px 6px;
        border-radius: 3px;
        font-weight: 500;
    }
}

// ==================== 非炫彩信息区域 ====================
.info-section {
    .info-row {
        display: flex;
        align-items: center;
        padding: 10px 0;
        border-bottom: 1px solid var(--colorBorderSecondary, rgba(0, 0, 0, 0.04));

        &:last-child {
            border-bottom: none;
        }

        .info-label {
            flex: 0 0 80px;
            font-size: 13px;
            color: var(--colorTextSecondary, rgba(0, 0, 0, 0.45));
        }

        .info-value {
            flex: 1;
            font-size: 14px;
            color: var(--colorText, rgba(0, 0, 0, 0.85));
            font-weight: 500;

            &.highlight {
                color: #d4af37;
                font-size: 16px;
                font-weight: 600;
            }
        }
    }
}

// ==================== 响应式适配 ====================
@media (max-width: 576px) {
    .chromas-grid {
        grid-template-columns: repeat(3, 1fr);
        gap: 8px;
    }

    .chroma-thumb {
        aspect-ratio: 2 / 3;
    }

    .section-header {
        margin-bottom: 8px;
    }

    .info-section .info-row {
        padding: 8px 0;

        .info-label {
            flex: 0 0 64px;
            font-size: 12px;
        }

        .info-value {
            font-size: 13px;
        }
    }
}

@media (min-width: 577px) and (max-width: 768px) {
    .chromas-grid {
        grid-template-columns: repeat(4, 1fr);
    }
}

@media (min-width: 769px) {
    .chromas-grid {
        grid-template-columns: repeat(5, 1fr);
    }
}
</style>
