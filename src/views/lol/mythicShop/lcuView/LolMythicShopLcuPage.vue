<script setup lang="ts">
import {
    computed,
    nextTick,
    onActivated,
    onBeforeUnmount,
    onDeactivated,
    onMounted,
    ref,
    watch
} from 'vue'
import {
    CloseOutlined,
    CopyOutlined,
    DownloadOutlined,
    LoadingOutlined
} from '@ant-design/icons-vue'
import useMythicShopStore from '@/store/modules/MythicShopStore'
import { LCU_ASSETS, LCU_MYTHIC_SHOP_GROUP_ORDER } from '../constants'
import { useAutoRefresh, useImagePreview, useShopData } from '../composables'
import { getGroupEndTime } from '../helpers'
import LcuItemModal from './LcuItemModal.vue'
import LcuMythicShopCard from './LcuMythicShopCard.vue'
import LcuRulesModal from './LcuRulesModal.vue'
import LcuSectionExportCanvas from './LcuSectionExportCanvas.vue'
import {
    buildLcuDisplayItem,
    fetchBuguoguoLayoutMeta,
    formatLcuDuration,
    getLcuSectionKey,
    getLcuSectionLabel,
    MYTHIC_ICON_FALLBACK_SVG
} from './lcuHelpers'
import type { LcuDisplayItem, LcuItemMeta, LcuSectionKey } from './lcuHelpers'
import { useSectionScreenshot } from './useSectionScreenshot'
import type { ScreenshotAction } from './useSectionScreenshot'
import './lcuFonts.scss'

interface LcuSection {
    groupKey: string
    key: LcuSectionKey
    label: string
    refreshAt: string
    items: LcuDisplayItem[]
}

const mythicShopStore = useMythicShopStore()
const { loading, updateTime, groupedProducts, forceTimeUpdate, loadShopData } = useShopData()
const { setupTimeUpdateTimer } = useAutoRefresh(forceTimeUpdate)
const imagePreview = useImagePreview()
const {
    exportingKey,
    exportAction,
    exportSection,
    setExportCanvasEl,
    captureSection,
    cancelCapture
} = useSectionScreenshot()

const includeMiniProgramQr = computed({
    get: () => mythicShopStore.includeMiniProgramQr,
    set: (val: boolean) => mythicShopStore.setIncludeMiniProgramQr(val)
})

const layoutMode = ref<'fixed' | 'fluid'>('fixed')
const layoutModeOptions = [
    { label: '客户端比例 (1055px)', value: 'fixed' },
    { label: '宽屏自适应', value: 'fluid' }
]
const searchQuery = ref('')
const activeSectionKey = ref<LcuSectionKey>('featured')
const balanceMode = ref<'none' | '67' | '500'>('none')
const balanceModeOptions = [
    { label: '隐藏余额', value: 'none' },
    { label: '模拟 67 精萃', value: '67' },
    { label: '模拟 500 精萃', value: '500' }
]
const simulatedBalance = computed<number | null>(() =>
    balanceMode.value === 'none' ? null : Number(balanceMode.value)
)
const layoutMetaMap = ref<Map<string, LcuItemMeta>>(new Map())
const timeTick = ref(0)

const scrollContainerRef = ref<HTMLElement | null>(null)
const hasTopFade = ref(false)
const hasBottomFade = ref(false)
const lockScrollSpy = ref(false)
const mythicIconSrc = ref<string>(LCU_ASSETS.mythicIconUrl)

const modalOpen = ref(false)
const modalDisplayItem = ref<LcuDisplayItem | null>(null)
const modalImageUrl = ref('')
const rulesOpen = ref(false)

let spyObserver: IntersectionObserver | null = null
let lockTimer: number | null = null
let tickTimer: number | null = null

const allSections = computed<LcuSection[]>(() => {
    const raw = groupedProducts.value || {}
    const orderedKeys: string[] = []

    LCU_MYTHIC_SHOP_GROUP_ORDER.forEach((k) => {
        if (raw[k]?.length) orderedKeys.push(k)
    })
    Object.keys(raw).forEach((k) => {
        if (!orderedKeys.includes(k) && raw[k]?.length) orderedKeys.push(k)
    })

    return orderedKeys.map((groupKey) => {
        const key = getLcuSectionKey(groupKey)
        const rawItems = raw[groupKey] || []

        const getItemMeta = (item: { instanceId: string; itemId: string }) =>
            layoutMetaMap.value.get(item.instanceId) || layoutMetaMap.value.get(item.itemId)

        const sortedRaw = [...rawItems].sort((a, b) => {
            const metaA = getItemMeta(a)
            const metaB = getItemMeta(b)
            if (metaA && metaB) return metaA.orderIndex - metaB.orderIndex
            if (metaA) return -1
            if (metaB) return 1
            return 0
        })

        const items = sortedRaw.map((item, idx) =>
            buildLcuDisplayItem(item, key, idx, getItemMeta(item))
        )

        return {
            groupKey,
            key,
            label: getLcuSectionLabel(groupKey),
            refreshAt: key === 'featured' ? '' : getGroupEndTime(rawItems),
            items
        }
    })
})

const filteredSections = computed<LcuSection[]>(() => {
    const q = searchQuery.value.trim().toLowerCase()
    if (!q) return allSections.value

    return allSections.value
        .map((sec) => ({
            ...sec,
            items: sec.items.filter((d) => {
                const name = (d.displayName || '').toLowerCase()
                const hero = (d.item.heroInfo?.name || '').toLowerCase()
                const alias = (d.item.heroInfo?.alias || '').toLowerCase()
                const keywords = (d.item.heroInfo?.keywords || '').toLowerCase()
                return (
                    name.includes(q) ||
                    hero.includes(q) ||
                    alias.includes(q) ||
                    keywords.includes(q)
                )
            })
        }))
        .filter((sec) => sec.items.length > 0)
})

const navCountMap = computed<Record<string, number>>(() => {
    const map: Record<string, number> = {}
    filteredSections.value.forEach((sec) => {
        map[sec.key] = sec.items.length
    })
    return map
})

const getSectionTimerText = (refreshAt: string): string => {
    // eslint-disable-next-line no-void
    void timeTick.value
    // eslint-disable-next-line no-void
    void forceTimeUpdate.value
    return formatLcuDuration(refreshAt, true)
}

const syncScrollFade = () => {
    const sc = scrollContainerRef.value
    if (!sc) return
    const canScroll = sc.scrollHeight - sc.clientHeight > 2
    hasTopFade.value = canScroll && sc.scrollTop > 2
    hasBottomFade.value = canScroll && sc.scrollTop + sc.clientHeight < sc.scrollHeight - 2
}

const handleScroll = () => {
    syncScrollFade()
    if (lockScrollSpy.value) return
    const sc = scrollContainerRef.value
    if (!sc) return
    if (sc.scrollTop + sc.clientHeight >= sc.scrollHeight - 24) {
        const list = filteredSections.value
        if (list.length > 0) {
            activeSectionKey.value = list[list.length - 1].key
        }
    }
}

const setupScrollSpy = () => {
    if (spyObserver) {
        spyObserver.disconnect()
        spyObserver = null
    }
    const sc = scrollContainerRef.value
    if (!sc || typeof IntersectionObserver === 'undefined') return

    const els = sc.querySelectorAll<HTMLElement>('.lcu-section')
    if (!els.length) return

    spyObserver = new IntersectionObserver(
        (entries) => {
            if (lockScrollSpy.value) return
            const visible = entries
                .filter((e) => e.isIntersecting)
                .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
            if (visible.length > 0) {
                const key = visible[0].target.getAttribute('data-section-key') as LcuSectionKey
                if (key) activeSectionKey.value = key
            }
        },
        {
            root: sc,
            rootMargin: '-12% 0px -65% 0px',
            threshold: 0.01
        }
    )

    els.forEach((el) => spyObserver?.observe(el))
}

const scrollToSection = (key: LcuSectionKey) => {
    const sc = scrollContainerRef.value
    if (!sc) return
    const target = sc.querySelector<HTMLElement>(`#lcu-sec-${key}`)
    if (!target) return

    activeSectionKey.value = key
    lockScrollSpy.value = true

    const isInnerScrollable = sc.scrollHeight > sc.clientHeight + 2
    if (isInnerScrollable) {
        const offsetTop =
            target.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 8
        sc.scrollTo({ top: Math.max(0, offsetTop), behavior: 'smooth' })
    } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }

    if (lockTimer) window.clearTimeout(lockTimer)
    lockTimer = window.setTimeout(() => {
        lockScrollSpy.value = false
    }, 650)
}

const handleSelectItem = (displayItem: LcuDisplayItem, currentImageUrl: string) => {
    modalDisplayItem.value = displayItem
    modalImageUrl.value = currentImageUrl
    modalOpen.value = true
}

const handlePreviewImage = (url: string) => {
    if (!modalDisplayItem.value) return
    imagePreview.show(url, modalDisplayItem.value.item)
}

const handleMythicIconError = () => {
    if (mythicIconSrc.value !== MYTHIC_ICON_FALLBACK_SVG) {
        mythicIconSrc.value = MYTHIC_ICON_FALLBACK_SVG
    }
}

const handleExportSection = (sec: LcuSection, action: ScreenshotAction) => {
    captureSection(
        {
            groupKey: sec.groupKey,
            key: sec.key,
            label: sec.label,
            timerText: sec.refreshAt ? getSectionTimerText(sec.refreshAt) : '',
            items: sec.items
        },
        action
    )
}

watch(
    () => filteredSections.value.length,
    async () => {
        await nextTick()
        setupScrollSpy()
        syncScrollFade()
    }
)

onMounted(async () => {
    await Promise.all([
        loadShopData(),
        fetchBuguoguoLayoutMeta().then((m) => {
            layoutMetaMap.value = m
        })
    ])
    setupTimeUpdateTimer()

    await nextTick()
    setupScrollSpy()
    syncScrollFade()

    tickTimer = window.setInterval(() => {
        timeTick.value += 1
    }, 30000)
})

onActivated(async () => {
    await nextTick()
    syncScrollFade()
})

onDeactivated(() => {
    cancelCapture(true)
})

onBeforeUnmount(() => {
    cancelCapture(true)
    if (spyObserver) spyObserver.disconnect()
    if (lockTimer) window.clearTimeout(lockTimer)
    if (tickTimer) window.clearInterval(tickTimer)
})
</script>

<template>
    <div class="lcu-stage-page">
        <!-- 轻量控制条：容器宽度 / 余额模拟 / 数据更新时间 -->
        <div class="lcu-meta-bar">
            <div class="lcu-meta-left">
                <span v-if="updateTime" class="lcu-update-time">
                    数据更新时间：{{ updateTime }}
                </span>
            </div>
            <div class="lcu-meta-right">
                <a-checkbox v-model:checked="includeMiniProgramQr"> 截图附小程序码 </a-checkbox>
                <a-segmented
                    v-model:value="layoutMode"
                    class="lcu-layout-mode-control"
                    size="small"
                    :options="layoutModeOptions"
                />
                <a-segmented
                    v-model:value="balanceMode"
                    size="small"
                    :options="balanceModeOptions"
                />
            </div>
        </div>

        <!-- LOL 客户端神话商城主容器 (.lol-mythic-lcu) -->
        <div
            class="lol-mythic-lcu"
            :class="layoutMode === 'fluid' ? 'is-fluid' : 'is-fixed'"
            :style="{ backgroundImage: `url('${LCU_ASSETS.backgroundUrl}')` }"
        >
            <!-- 顶部 49px 二级子导航栏 -->
            <header class="lcu-sub-header">
                <div class="sub-nav-tabs" role="tablist" aria-label="战利品子导航">
                    <span class="sub-nav-tab">合成</span>
                    <span class="sub-nav-divider" aria-hidden="true" />
                    <span class="sub-nav-tab">圣堂</span>
                    <span class="sub-nav-tab active">神话商城</span>
                </div>

                <div class="sub-header-right">
                    <div
                        v-if="simulatedBalance !== null"
                        class="me-balance-pill"
                        title="模拟神话精萃余额"
                    >
                        <img
                            class="me-icon-img"
                            :src="mythicIconSrc"
                            alt=""
                            width="16"
                            height="16"
                            referrerpolicy="no-referrer"
                            @error="handleMythicIconError"
                        />
                        <span class="me-balance-val">{{ simulatedBalance }}</span>
                    </div>
                    <button
                        type="button"
                        class="help-circle-btn"
                        title="神话商城轮换规则"
                        aria-label="神话商城轮换规则"
                        @click="rulesOpen = true"
                    >
                        ?
                    </button>
                </div>
            </header>

            <!-- 双栏主体 -->
            <div class="lcu-body">
                <!-- 全局居中加载态 -->
                <div v-if="loading && !allSections.length" class="lcu-loading-wrap">
                    <a-spin size="large" />
                </div>

                <!-- 搜索无结果空状态（1:1 对齐客户端 image_ee6281.jpg） -->
                <div v-else-if="!loading && !filteredSections.length" class="lcu-empty-state">
                    没有与您的搜索结果匹配的道具
                </div>

                <!-- 左侧 216px 导航栏 -->
                <aside class="lcu-sidebar" aria-label="神话商城分区导航">
                    <div class="lcu-search-wrap">
                        <svg
                            class="lcu-search-icon"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                        >
                            <circle cx="11" cy="11" r="7" />
                            <line x1="16.65" y1="16.65" x2="21" y2="21" />
                        </svg>
                        <input
                            v-model="searchQuery"
                            type="text"
                            class="lcu-search-input"
                            placeholder="搜索"
                            autocomplete="off"
                            aria-label="搜索神话商城商品"
                        />
                        <button
                            v-if="searchQuery"
                            type="button"
                            class="lcu-search-clear"
                            aria-label="清空搜索"
                            @click="searchQuery = ''"
                        >
                            ×
                        </button>
                    </div>

                    <ul v-if="filteredSections.length" class="lcu-nav-list">
                        <li v-for="sec in filteredSections" :key="sec.key">
                            <button
                                type="button"
                                class="lcu-nav-btn"
                                :class="{ active: activeSectionKey === sec.key }"
                                @click="scrollToSection(sec.key)"
                            >
                                <span>{{ sec.label }}</span>
                                <span v-if="searchQuery" class="lcu-nav-count">
                                    {{ navCountMap[sec.key] || 0 }}
                                </span>
                            </button>
                        </li>
                    </ul>
                </aside>

                <!-- 右侧内容滚动区 -->
                <main
                    ref="scrollContainerRef"
                    class="lcu-content"
                    :class="{
                        'has-top-fade': hasTopFade,
                        'has-bottom-fade': hasBottomFade
                    }"
                    @scroll.passive="handleScroll"
                >
                    <template v-if="filteredSections.length">
                        <section
                            v-for="sec in filteredSections"
                            :id="`lcu-sec-${sec.key}`"
                            :key="sec.groupKey"
                            class="lcu-section"
                            :data-section-key="sec.key"
                        >
                            <div class="lcu-section-header">
                                <h2 class="lcu-section-title">{{ sec.label }}</h2>
                                <div v-if="sec.refreshAt" class="lcu-section-timer">
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        stroke-width="1.8"
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        aria-hidden="true"
                                    >
                                        <circle cx="12" cy="12" r="9.5" />
                                        <polyline points="12 6.5 12 12 15.5 14.2" />
                                    </svg>
                                    <span>
                                        该分区将在{{ getSectionTimerText(sec.refreshAt) }}内刷新
                                    </span>
                                </div>
                                <div
                                    class="lcu-section-actions"
                                    :class="{ 'is-exporting': exportingKey === sec.groupKey }"
                                >
                                    <template v-if="exportingKey === sec.groupKey">
                                        <span class="lcu-section-exporting-status">
                                            <LoadingOutlined spin />
                                            <span>
                                                {{
                                                    exportAction === 'copy'
                                                        ? '正在复制截图...'
                                                        : '正在生成PNG...'
                                                }}
                                            </span>
                                        </span>
                                        <button
                                            type="button"
                                            class="lcu-section-action-btn is-cancel"
                                            title="取消当前截图生成"
                                            @click="cancelCapture()"
                                        >
                                            <CloseOutlined />
                                            <span>取消</span>
                                        </button>
                                    </template>
                                    <template v-else>
                                        <button
                                            type="button"
                                            class="lcu-section-action-btn"
                                            :disabled="Boolean(exportingKey)"
                                            title="复制本组完整高清截图到剪贴板"
                                            @click="handleExportSection(sec, 'copy')"
                                        >
                                            <CopyOutlined />
                                            <span>复制截图</span>
                                        </button>
                                        <button
                                            type="button"
                                            class="lcu-section-action-btn"
                                            :disabled="Boolean(exportingKey)"
                                            title="下载本组完整高清 PNG"
                                            @click="handleExportSection(sec, 'download')"
                                        >
                                            <DownloadOutlined />
                                            <span>下载PNG</span>
                                        </button>
                                    </template>
                                </div>
                            </div>

                            <div
                                :class="sec.key === 'featured' ? 'featured-grid' : 'rotation-grid'"
                            >
                                <LcuMythicShopCard
                                    v-for="(displayItem, idx) in sec.items"
                                    :key="displayItem.item.instanceId || `${sec.key}-${idx}`"
                                    :display-item="displayItem"
                                    :simulated-balance="simulatedBalance"
                                    :time-tick="timeTick"
                                    :eager="sec.key === 'featured' && idx < 3"
                                    @select="(d, imgUrl) => handleSelectItem(d, imgUrl)"
                                />
                            </div>
                        </section>
                    </template>
                </main>
            </div>
        </div>

        <!-- 点击预览海克斯弹窗 -->
        <LcuItemModal
            :open="modalOpen"
            :display-item="modalDisplayItem"
            :image-url="modalImageUrl"
            :simulated-balance="simulatedBalance"
            @close="modalOpen = false"
            @preview-image="handlePreviewImage"
        />

        <!-- 轮换规则弹窗 -->
        <LcuRulesModal :open="rulesOpen" @close="rulesOpen = false" />

        <!-- 离屏按分组截图渲染画布 -->
        <LcuSectionExportCanvas
            :section="exportSection"
            :update-time="updateTime"
            :simulated-balance="simulatedBalance"
            :time-tick="timeTick"
            :include-mini-program-qr="includeMiniProgramQr"
            @ready-el="setExportCanvasEl"
        />

        <!-- 全屏大图预览（复用项目现有 useImagePreview） -->
        <a-image
            :width="200"
            :src="imagePreview.previewUrl.value"
            :style="{ display: 'none' }"
            :preview="{
                visible: imagePreview.visible.value,
                onVisibleChange: imagePreview.setVisible
            }"
        />
    </div>
</template>

<style lang="scss" scoped>
.lcu-stage-page {
    display: flex;
    flex-direction: column;
    align-items: center;
    min-height: calc(100vh - 64px);
    padding: 12px 16px 32px;
    background: #02060c;
}

.lcu-meta-bar {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 16px;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    max-width: 1055px;
    margin-bottom: 10px;
    color: #a09b8c;
    font-size: 12px;
}

.lcu-meta-right {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
}

.lol-mythic-lcu {
    --font-display: 'LoL Display', 'LoL Display CN', 'Microsoft YaHei', 'Times New Roman', serif;
    --font-body: 'LoL Body', 'LoL Body CN', 'Microsoft YaHei', arial, sans-serif;

    position: relative;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    color: #f0e6d2;
    font-family: var(--font-body);
    background-color: #010a13;
    background-repeat: no-repeat;
    background-position: 0 0;
    background-size: 100% 112.676%;
    box-shadow: 0 0 0 1px rgb(120 90 40 / 45%), 0 18px 48px rgb(0 0 0 / 72%);

    &.is-fixed {
        width: 1055px;
        max-width: 100%;
        height: 639px;
    }

    &.is-fluid {
        width: 100%;
        max-width: 1319px;
        height: min(760px, calc(100vh - 140px));
        min-height: 600px;
    }
}

/* 顶部 49px 二级子导航 */
.lcu-sub-header {
    position: relative;
    z-index: 10;
    display: flex;
    flex-shrink: 0;
    align-items: flex-start;
    justify-content: space-between;
    height: 49px;
    padding: 12px 23px 0 30px;
}

.sub-nav-tabs {
    display: flex;
    gap: 30px;
    align-items: center;
    height: 28px;
}

.sub-nav-tab {
    position: relative;
    display: inline-flex;
    align-items: center;
    height: 100%;
    color: #c3bead;
    font-weight: 400;
    font-size: 12px;
    font-family: var(--font-display);
    letter-spacing: 0.04em;
    user-select: none;

    &.active {
        color: #f0e6d2;

        &::after {
            position: absolute;
            right: -2px;
            bottom: 0;
            left: -2px;
            height: 1px;
            background: linear-gradient(
                90deg,
                transparent,
                #c89b3c 20%,
                #f0e6d2 50%,
                #c89b3c 80%,
                transparent
            );
            content: '';
        }
    }
}

.sub-nav-divider {
    width: 1px;
    height: 14px;
    margin: 0 -10px;
    background: rgb(200 170 110 / 28%);
}

.sub-header-right {
    display: flex;
    gap: 14px;
    align-items: center;
    height: 30px;
}

.me-balance-pill {
    display: inline-flex;
    gap: 3px;
    align-items: center;
    height: 26px;
    padding: 0 8px 0 5px;
    color: #f0e6d2;
    font-weight: 700;
    font-size: 14px;
    font-family: var(--font-display);
    letter-spacing: 0.075em;
    background-color: #010a13;
    border: 1px solid hsl(45deg 10% 59% / 50.2%);
    border-radius: 15px;
    -webkit-font-smoothing: antialiased;

    .me-icon-img {
        display: block;
        width: 16px;
        height: 16px;
    }

    .me-balance-val {
        line-height: 1;
    }
}

.help-circle-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 18px;
    height: 18px;
    padding: 0;
    color: #010a13;
    font-weight: 800;
    font-size: 12px;
    line-height: 1;
    background: #c89b3c;
    border: none;
    border-radius: 50%;
    cursor: pointer;
    transition: background-color 140ms ease;

    &:hover {
        background: #f0e6d2;
    }
}

/* 双栏主体 */
.lcu-body {
    position: relative;
    z-index: 1;
    display: flex;
    flex: 1;
    min-height: 0;
    overflow: hidden;
}

.lcu-sidebar {
    z-index: 2;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
    width: 216px;
    height: 100%;
    background: linear-gradient(
        88deg,
        rgb(1 10 19 / 80%) 6.14%,
        rgb(1 10 19 / 17%) 74.72%,
        rgb(1 10 19 / 0%) 100%
    );
}

.lcu-search-wrap {
    position: relative;
    width: 200px;
    margin: 0 0 11px 16px;
}

.lcu-search-icon {
    position: absolute;
    top: 50%;
    left: 10px;
    width: 13px;
    height: 13px;
    color: #a09b8c;
    transform: translateY(-50%);
    pointer-events: none;
}

.lcu-search-input {
    box-sizing: border-box;
    width: 100%;
    height: 30px;
    padding: 0 26px 0 30px;
    color: #f0e6d2;
    font-size: 12px;
    font-family: var(--font-body);
    background: rgb(1 10 19 / 72%);
    border: 1px solid #785a28;
    outline: none;
    transition: border-color 150ms ease;

    &::placeholder {
        color: #a09b8c;
    }

    &:focus {
        border-color: #c8aa6e;
    }
}

.lcu-search-clear {
    position: absolute;
    top: 50%;
    right: 6px;
    padding: 0 4px;
    color: #a09b8c;
    font-size: 14px;
    line-height: 1;
    background: transparent;
    border: none;
    transform: translateY(-50%);
    cursor: pointer;

    &:hover {
        color: #f0e6d2;
    }
}

.lcu-nav-list {
    margin: 0;
    padding: 0;
    list-style: none;
}

.lcu-nav-btn {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    height: 36px;
    padding: 0 16px 0 30px;
    color: #f0e6d2;
    font-weight: 700;
    font-size: 15px;
    font-family: var(--font-display);
    line-height: 16px;
    letter-spacing: 0.05em;
    text-align: left;
    background: transparent;
    border: none;
    border-left: 3px solid transparent;
    cursor: pointer;
    transition: background-color 220ms ease;
    -webkit-font-smoothing: antialiased;

    &:hover {
        background-color: hsl(40deg 50% 88% / 10%);
    }

    &.active {
        background-color: hsl(40deg 50% 88% / 10%);
        border-left-color: #c89b3c;
    }
}

.lcu-nav-count {
    color: #a09b8c;
    font-weight: 400;
    font-size: 12px;
    font-family: var(--font-body);
}

/* 右侧内容滚动区（精确 1055px 对齐 + 7px 底部留白 + 原生边缘羽化） */
.lcu-content {
    flex: 1;
    min-width: 0;
    height: calc(100% - 7px);
    padding: 0 12px 0 16px;
    overflow-x: hidden;
    overflow-y: auto;
    scroll-behavior: smooth;
    mask-image: none;

    &.has-top-fade:not(.has-bottom-fade) {
        mask-image: linear-gradient(to bottom, transparent 0, #000 20px, #000 100%);
    }

    &.has-bottom-fade:not(.has-top-fade) {
        mask-image: linear-gradient(to bottom, #000 0, #000 calc(100% - 26px), transparent 100%);
    }

    &.has-top-fade.has-bottom-fade {
        mask-image: linear-gradient(
            to bottom,
            transparent 0,
            #000 20px,
            #000 calc(100% - 26px),
            transparent 100%
        );
    }

    &::-webkit-scrollbar {
        width: 11px;
        height: 11px;
        background-color: transparent;
    }

    &::-webkit-scrollbar-thumb {
        min-height: 32px;
        background-color: #785a28;
        background-clip: padding-box;
        border: 3px solid transparent;
        border-radius: 6px;

        &:hover {
            background-color: #c8aa6e;
        }

        &:active {
            background-color: #463714;
        }
    }
}

.lcu-loading-wrap {
    position: absolute;
    inset: 0;
    z-index: 5;
    display: flex;
    align-items: center;
    justify-content: center;
    pointer-events: none;
}

/* 100% 对齐 Riot .shoppefront-category-title + .reset-timer */
.lcu-section-header {
    display: flex;
    align-items: flex-start;
    margin: 25px 0 15px;
}

.lcu-section {
    scroll-margin-top: 8px;

    &:first-child .lcu-section-header {
        margin-top: 15px;
        margin-bottom: 15px;
    }

    &:last-child {
        padding-bottom: 15px;
    }
}

.lcu-section-title {
    margin: 0;
    color: #ccc4b3;
    font-weight: 700;
    font-size: 18px;
    font-family: var(--font-display);
    line-height: 22px;
    letter-spacing: 0.05em;
    -webkit-font-smoothing: antialiased;
}

.lcu-section-timer {
    display: inline-flex;
    gap: 8px;
    align-items: center;
    margin: -2px 0 0 1px;
    padding: 6px 15px;
    color: #a09b8c;
    font-weight: 400;
    font-size: 14px;
    font-family: var(--font-body);
    line-height: 14px;
    letter-spacing: 0.025em;
    -webkit-font-smoothing: subpixel-antialiased;

    svg {
        flex-shrink: 0;
        width: 13px;
        height: 13px;
        margin: 2px 0 2px -2px;
        color: #cdbe91;
    }
}

.lcu-section-actions {
    display: inline-flex;
    gap: 6px;
    align-items: center;
    margin-left: auto;
    opacity: 0.45;
    transition: opacity 160ms ease;

    &:focus-within,
    &.is-exporting {
        opacity: 1;
    }
}

.lcu-section-exporting-status {
    display: inline-flex;
    gap: 5px;
    align-items: center;
    color: #cdbe91;
    font-size: 11px;
    font-family: var(--font-body);
    line-height: 1;
}

.lcu-section-header:hover .lcu-section-actions {
    opacity: 1;
}

.lcu-section-action-btn {
    display: inline-flex;
    gap: 4px;
    align-items: center;
    height: 22px;
    padding: 0 8px;
    color: #cdbe91;
    font-size: 11px;
    font-family: var(--font-body);
    line-height: 1;
    background: rgb(9 18 30 / 72%);
    border: 1px solid rgb(120 90 40 / 70%);
    border-radius: 2px;
    cursor: pointer;
    transition: all 140ms ease;

    &:disabled {
        cursor: wait;
        opacity: 0.45;
    }

    &:hover:not(:disabled) {
        color: #f0e6d2;
        background: rgb(30 35 40 / 92%);
        border-color: #c8aa6e;
    }

    &.is-cancel {
        color: #ff6b81;
        background: rgb(42 12 18 / 82%);
        border-color: rgb(255 35 69 / 55%);

        &:hover {
            color: #fff;
            background: rgb(140 24 44 / 92%);
            border-color: #ff2345;
        }
    }
}

.featured-grid,
.rotation-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
}

.lcu-empty-state {
    position: absolute;
    inset: 0;
    z-index: 4;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #f0e6d2;
    font-weight: 400;
    font-size: 14px;
    font-family: var(--font-body);
    letter-spacing: 0.025em;
    text-align: center;
    pointer-events: none;
}

@media (max-width: 1024px) {
    .lcu-layout-mode-control {
        display: none;
    }

    .lol-mythic-lcu {
        background-position: center top;
        background-size: cover;
    }

    .lol-mythic-lcu.is-fixed,
    .lol-mythic-lcu.is-fluid {
        width: 100%;
        height: auto;
        min-height: 600px;
    }

    .lcu-body {
        flex-direction: column;
    }

    .lcu-sidebar {
        flex-flow: row wrap;
        gap: 10px;
        align-items: center;
        width: 100%;
        height: auto;
        padding: 10px 14px;
        border-bottom: 1px solid rgb(200 170 110 / 14%);
    }

    .lcu-search-wrap {
        width: 180px;
        margin: 0;
    }

    .lcu-nav-list {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
    }

    .lcu-nav-btn {
        width: auto;
        height: 30px;
        padding: 0 12px;
        font-size: 13px;
        border-bottom: 2px solid transparent;
        border-left: none;

        &.active {
            border-bottom-color: #c89b3c;
        }
    }

    .lcu-content {
        height: auto;
        padding: 12px 14px 20px;
        overflow-y: visible;
        mask-image: none;
    }

    .lcu-section-actions {
        opacity: 1;
    }

    .featured-grid,
    .rotation-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
    }
}

@media (max-width: 768px) {
    .lcu-stage-page {
        padding: 8px 10px 24px;
    }

    .lcu-meta-bar {
        gap: 8px 10px;
        margin-bottom: 8px;
    }

    .lcu-meta-right {
        gap: 6px 8px;
        justify-content: space-between;
        width: 100%;
    }

    .lcu-sub-header {
        height: 44px;
        padding: 10px 14px 0;
    }

    .sub-nav-tabs {
        gap: 16px;
    }

    .lcu-sidebar {
        gap: 8px;
        padding: 10px 12px;
    }

    .lcu-search-wrap {
        width: 100%;
    }

    .lcu-nav-list {
        flex-wrap: nowrap;
        width: 100%;
        overflow-x: auto;
        scrollbar-width: none;

        &::-webkit-scrollbar {
            display: none;
        }
    }

    .lcu-nav-btn {
        flex-shrink: 0;
        height: 32px;
        padding: 0 10px;
        font-size: 13px;
        white-space: nowrap;
    }

    .lcu-content {
        padding: 8px 12px 18px;
    }

    .lcu-section-header {
        flex-wrap: wrap;
        gap: 6px 10px;
        align-items: center;
        margin: 18px 0 12px;
    }

    .lcu-section-title {
        font-size: 16px;
        line-height: 20px;
    }

    .lcu-section-timer {
        order: 3;
        width: 100%;
        margin: 0;
        padding: 0;
        font-size: 12px;
        line-height: 16px;
    }

    .lcu-section-action-btn {
        height: 26px;
        padding: 0 8px;
    }

    .featured-grid,
    .rotation-grid {
        gap: 10px;
    }
}
</style>
