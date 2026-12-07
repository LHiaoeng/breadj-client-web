<template>
    <!-- 移动端：底部抽屉承载炫彩与道具详情，避免窄屏 Popover 裁切与误触 -->
    <template v-if="isMobile">
        <a-button
            key="info"
            type="text"
            size="small"
            class="item-info-trigger"
            title="炫彩与道具详情"
            aria-label="炫彩与道具详情"
            @click.stop="openMobileDrawer"
        >
            <template #icon>
                <info-circle-outlined />
            </template>
        </a-button>

        <a-drawer
            :open="mobileDrawerOpen"
            placement="bottom"
            size="auto"
            :z-index="950"
            destroy-on-hidden
            :styles="drawerStyles"
            @close="closeMobileDrawer"
        >
            <template #title>
                <div class="popover-title">
                    <div class="popover-title-main">
                        <span class="popover-title-text">{{ item.shopItemName }}</span>
                        <a-tag
                            v-if="tencentChromasInfo?.tencentChromas"
                            color="purple"
                            variant="filled"
                            class="title-tag"
                        >
                            臻彩
                        </a-tag>
                    </div>
                    <span
                        v-if="item.isChromas === '1' && totalChromaCount > 0"
                        class="section-count"
                    >
                        共 {{ totalChromaCount }} 款
                    </span>
                </div>
            </template>

            <ItemInfoContent
                :item="item"
                :is-loading="isLoading"
                :show-bg-image="showBgImage"
                is-mobile
                :tencent-chromas-info="tencentChromasInfo"
                :pbe-base-info="pbeBaseInfo"
                :ordered-chromas-list="orderedChromasList"
                :total-chroma-count="totalChromaCount"
                :item-info="itemInfo"
                :get-chroma-image-url="getChromaImageUrl"
                @preview="previewImage"
            />
        </a-drawer>
    </template>

    <!-- 桌面端：Hover 预览 + 点击固定 Popover -->
    <a-popover
        v-else
        ref="popoverRef"
        :open="popoverOpen"
        trigger="hover"
        placement="topRight"
        :arrow="{ pointAtCenter: true }"
        :mouse-enter-delay="0.12"
        :mouse-leave-delay="0.25"
        :z-index="900"
        :styles="popoverStyles"
        :classes="{ root: 'item-info-overlay' }"
        @open-change="handleHoverOpenChange"
    >
        <template #title>
            <div class="popover-title">
                <div class="popover-title-main">
                    <span class="popover-title-text">{{ item.shopItemName }}</span>
                    <a-tag
                        v-if="tencentChromasInfo?.tencentChromas"
                        color="purple"
                        variant="filled"
                        class="title-tag"
                    >
                        臻彩
                    </a-tag>
                </div>
                <div class="popover-title-extra">
                    <span
                        v-if="item.isChromas === '1' && totalChromaCount > 0"
                        class="section-count"
                    >
                        共 {{ totalChromaCount }} 款
                    </span>
                    <a-button
                        v-if="pinned"
                        type="text"
                        size="small"
                        class="popover-close-btn"
                        title="关闭"
                        aria-label="关闭"
                        @click.stop="closePopover"
                    >
                        <template #icon>
                            <close-outlined />
                        </template>
                    </a-button>
                </div>
            </div>
        </template>

        <template #content>
            <div ref="popupBodyRef">
                <ItemInfoContent
                    :item="item"
                    :is-loading="isLoading"
                    :show-bg-image="showBgImage"
                    :tencent-chromas-info="tencentChromasInfo"
                    :pbe-base-info="pbeBaseInfo"
                    :ordered-chromas-list="orderedChromasList"
                    :total-chroma-count="totalChromaCount"
                    :item-info="itemInfo"
                    :get-chroma-image-url="getChromaImageUrl"
                    @preview="previewImage"
                />
            </div>
        </template>

        <span ref="triggerWrapRef" class="item-info-trigger-wrap">
            <a-button
                key="info"
                type="text"
                size="small"
                class="item-info-trigger"
                :class="{ 'is-pinned': pinned }"
                title="悬停查看 / 点击固定炫彩详情"
                aria-label="炫彩与道具详情"
                @click.stop="togglePin"
            >
                <template #icon>
                    <info-circle-outlined />
                </template>
            </a-button>
        </span>
    </a-popover>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { CloseOutlined, InfoCircleOutlined } from '@antdv-next/icons'
import { theme } from 'antdv-next'
import type { PopoverRef } from 'antdv-next'
import type { ChromasVO } from '@/types/lol/chromas_vo.d'
import type { Item } from '../types'
import ItemInfoContent from './ItemInfoContent.vue'

const { useToken } = theme
const { token } = useToken()

const props = defineProps<{
    item: Item
    showChromaBg?: boolean
    isMobile?: boolean
    tencentChromasInfo?: ChromasVO
    tencentChromasLoading?: boolean
    itemInfo?: any
    itemInfoLoading?: boolean
    previewVisible?: boolean
    // eslint-disable-next-line no-unused-vars
    setImgVisible?: (visible: boolean, url?: string) => void
}>()

const emit = defineEmits<{
    // eslint-disable-next-line no-unused-vars
    (e: 'popoverChange', visible: boolean): void
}>()

const popoverRef = ref<PopoverRef | null>(null)
const triggerWrapRef = ref<HTMLElement | null>(null)
const popupBodyRef = ref<HTMLElement | null>(null)

const hovered = ref(false)
const pinned = ref(false)
const mobileDrawerOpen = ref(false)

const popoverOpen = computed(() => !props.isMobile && (hovered.value || pinned.value))
const isOpen = computed(() => (props.isMobile ? mobileDrawerOpen.value : popoverOpen.value))

const popoverTokenVars = computed<Record<string, string>>(() => ({
    '--item-info-text': token.value.colorText,
    '--item-info-text-secondary': token.value.colorTextSecondary,
    '--item-info-bg': token.value.colorBgContainer,
    '--item-info-fill': token.value.colorFillAlter,
    '--item-info-border': token.value.colorBorderSecondary,
    '--item-info-primary': token.value.colorPrimary
}))

const popoverStyles = computed(() => ({
    root: {
        maxWidth: 'calc(100vw - 24px)'
    },
    container: popoverTokenVars.value
}))

const drawerStyles = computed(() => ({
    wrapper: {
        maxHeight: '78vh',
        borderRadius: '16px 16px 0 0',
        overflow: 'hidden'
    },
    section: {
        borderRadius: '16px 16px 0 0',
        ...popoverTokenVars.value
    },
    header: {
        padding: '12px 16px'
    },
    body: {
        padding: '12px 16px 20px'
    }
}))

const showBgImage = computed(() => props.showChromaBg ?? true)

const pbeBaseInfo = computed(() => props.tencentChromasInfo?.pbeBaseInfo || null)

const sameSeriesChromasList = computed(
    () => props.tencentChromasInfo?.sameSkinLineChromasList || []
)

const sameSeriesTencentChromasList = computed(
    () => props.tencentChromasInfo?.sameSeriesTencentChromasList || []
)

const hasSameSeriesTencentChromas = computed(() =>
    Boolean(sameSeriesTencentChromasList.value?.length)
)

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

const totalChromaCount = computed(
    () => (pbeBaseInfo.value ? 1 : 0) + orderedChromasList.value.length
)

const isLoading = computed(() =>
    props.item.isChromas === '1'
        ? Boolean(props.tencentChromasLoading)
        : Boolean(props.itemInfoLoading)
)

const getChromaImageUrl = (instanceId: string, isTencentChroma = false) => {
    if (isTencentChroma) {
        return `https://game.gtimg.cn/images/lol/act/a20230715chromahub/skin/site3-${instanceId}.jpg`
    }
    return `https://game.gtimg.cn/images/lol/act/img/skinloading/${instanceId}.png`
}

const previewImage = (instanceId: string, isTencentChroma = false) => {
    if (props.setImgVisible) {
        props.setImgVisible(true, getChromaImageUrl(instanceId, isTencentChroma))
    }
}

const handleHoverOpenChange = (nextOpen: boolean) => {
    hovered.value = nextOpen
}

const closePopover = () => {
    pinned.value = false
    hovered.value = false
}

const togglePin = () => {
    if (pinned.value) {
        closePopover()
        return
    }
    pinned.value = true
}

const openMobileDrawer = () => {
    mobileDrawerOpen.value = true
}

const closeMobileDrawer = () => {
    mobileDrawerOpen.value = false
}

const handleOutsidePointerDown = (event: PointerEvent) => {
    if (!pinned.value || props.previewVisible) return

    const target = event.target as HTMLElement | null
    if (!target) return

    if (triggerWrapRef.value?.contains(target)) return
    if (popupBodyRef.value?.closest('.ant-popover')?.contains(target)) return
    if (target.closest('.ant-image-preview-root')) return

    closePopover()
}

const handleWindowKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && pinned.value && !props.previewVisible) {
        closePopover()
    }
}

const bindPinnedListeners = () => {
    window.addEventListener('pointerdown', handleOutsidePointerDown, true)
    window.addEventListener('keydown', handleWindowKeyDown)
}

const unbindPinnedListeners = () => {
    window.removeEventListener('pointerdown', handleOutsidePointerDown, true)
    window.removeEventListener('keydown', handleWindowKeyDown)
}

watch(pinned, (isPinned) => {
    if (isPinned) {
        bindPinnedListeners()
    } else {
        unbindPinnedListeners()
    }
})

watch(
    () => props.isMobile,
    () => {
        closePopover()
        closeMobileDrawer()
    }
)

const ACTIVE_POPOVER_EVENT = 'mythic-shop:item-info-open'

const handleOtherPopoverOpen = (event: Event) => {
    const openedId = (event as CustomEvent<string>).detail
    if (openedId && openedId !== props.item.instanceId) {
        closePopover()
        closeMobileDrawer()
    }
}

watch(isOpen, (open) => {
    emit('popoverChange', open)
    if (open) {
        window.dispatchEvent(
            new CustomEvent(ACTIVE_POPOVER_EVENT, { detail: props.item.instanceId })
        )
    }
})

watch(isLoading, async (loading, prevLoading) => {
    if (prevLoading && !loading && popoverOpen.value) {
        await nextTick()
        popoverRef.value?.forceAlign?.()
    }
})

onMounted(() => {
    window.addEventListener(ACTIVE_POPOVER_EVENT, handleOtherPopoverOpen)
})

onBeforeUnmount(() => {
    unbindPinnedListeners()
    window.removeEventListener(ACTIVE_POPOVER_EVENT, handleOtherPopoverOpen)
})
</script>

<style scoped lang="scss">
.item-info-trigger-wrap {
    display: inline-flex;
    align-items: center;
}

.item-info-trigger {
    &.is-pinned {
        color: var(--ms-primary, #1677ff);
        background: var(--ms-primary-bg, rgb(22 119 255 / 10%));
    }
}

.popover-title {
    display: flex;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
    min-width: 0;
}

.popover-title-main {
    display: flex;
    flex: 1;
    gap: 8px;
    align-items: center;
    min-width: 0;
}

.popover-title-text {
    overflow: hidden;
    font-weight: 600;
    font-size: 14px;
    white-space: nowrap;
    text-overflow: ellipsis;
}

.title-tag {
    flex-shrink: 0;
    margin: 0;
    font-size: 11px;
}

.popover-title-extra {
    display: inline-flex;
    flex-shrink: 0;
    gap: 6px;
    align-items: center;
}

.section-count {
    flex-shrink: 0;
    color: var(--item-info-text-secondary, rgb(0 0 0 / 45%));
    font-weight: 400;
    font-size: 12px;
}

.popover-close-btn {
    width: 22px;
    height: 22px;
    padding: 0;
    color: var(--item-info-text-secondary, rgb(0 0 0 / 45%));
}
</style>
