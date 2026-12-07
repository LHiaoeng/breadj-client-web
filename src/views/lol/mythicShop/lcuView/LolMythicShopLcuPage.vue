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
    LoadingOutlined,
    SettingOutlined
} from '@antdv-next/icons'
import LogoSvg from '@/components/common/LogoSvg.vue'
import useMythicShopStore from '@/store/modules/MythicShopStore'
import type { MythicShopViewMode } from '@/store/modules/MythicShopStore'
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

const viewMode = computed<MythicShopViewMode>({
    get: () => mythicShopStore.viewMode,
    set: (val) => mythicShopStore.setViewMode(val)
})
const viewOptions = [
    { label: '默认视图', value: 'default' },
    { label: 'LOL 客户端视图', value: 'lcu' }
]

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
            items: sec.items
                .filter((d) => {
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
                // 对齐 Riot 搜索态行为：搜索时取消大卡尺寸覆写，统一回退为默认 188×188 方格
                .map((d) => (d.tileSize === 'default' ? d : { ...d, tileSize: 'default' as const }))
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
    <div class="lcu-stage-page" :class="{ 'is-fluid-stage': layoutMode === 'fluid' }">
        <!-- 圣堂氛围环境光晕层 -->
        <div class="lcu-stage-ambient" aria-hidden="true">
            <div
                class="lcu-stage-ambient-img"
                :style="{ backgroundImage: `url('${LCU_ASSETS.backgroundUrl}')` }"
            />
            <div class="lcu-stage-ambient-glow" />
        </div>

        <!-- 单行极简海克斯顶栏（方案 B：纯净沉浸） -->
        <header class="lcu-top-bar">
            <div class="lcu-top-left">
                <button
                    type="button"
                    class="lcu-brand-btn"
                    title="返回首页"
                    @click="$router.push('/')"
                >
                    <LogoSvg class="lcu-brand-logo" />
                    <span class="lcu-brand-title">英雄联盟神话商城</span>
                </button>
                <span v-if="updateTime" class="lcu-top-sep" aria-hidden="true" />
                <span v-if="updateTime" class="lcu-update-time">更新于 {{ updateTime }}</span>
            </div>

            <div class="lcu-top-right">
                <a-segmented v-model:value="viewMode" size="small" :options="viewOptions" />
                <a-popover placement="bottomRight" trigger="click">
                    <template #content>
                        <div class="lcu-settings-panel">
                            <div class="lcu-setting-item lcu-layout-mode-control">
                                <span class="lcu-setting-label">窗口比例</span>
                                <a-segmented
                                    v-model:value="layoutMode"
                                    size="small"
                                    :options="layoutModeOptions"
                                />
                            </div>
                            <div class="lcu-setting-item">
                                <span class="lcu-setting-label">精萃余额模拟</span>
                                <a-segmented
                                    v-model:value="balanceMode"
                                    size="small"
                                    :options="balanceModeOptions"
                                />
                            </div>
                            <div class="lcu-setting-item is-inline">
                                <a-checkbox v-model:checked="includeMiniProgramQr">
                                    截图附带「轮换先知」小程序码
                                </a-checkbox>
                            </div>
                        </div>
                    </template>
                    <button
                        type="button"
                        class="lcu-settings-btn"
                        title="视图与截图设置"
                        aria-label="视图与截图设置"
                    >
                        <SettingOutlined />
                    </button>
                </a-popover>
            </div>
        </header>

        <!-- 中央一屏舞台容器 -->
        <div class="lcu-window-wrap">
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
                                        <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
                                            <path
                                                fill-rule="evenodd"
                                                clip-rule="evenodd"
                                                d="M6.99961 13.5896C10.5342 13.5896 13.3996 10.7242 13.3996 7.18955C13.3996 3.65493 10.5342 0.789551 6.99961 0.789551C3.46499 0.789551 0.599609 3.65493 0.599609 7.18955C0.599609 10.7242 3.46499 13.5896 6.99961 13.5896ZM6.99961 11.761C9.52434 11.761 11.571 9.71428 11.571 7.18955C11.571 4.66482 9.52434 2.61812 6.99961 2.61812C4.47488 2.61812 2.42818 4.66482 2.42818 7.18955C2.42818 9.71428 4.47488 11.761 6.99961 11.761Z"
                                                fill="currentColor"
                                            />
                                            <path
                                                fill-rule="evenodd"
                                                clip-rule="evenodd"
                                                d="M6.08496 4.44678H6.99925L7.54783 6.64108L9.7421 7.18965V8.10393H6.99925L6.69447 7.49439L6.08496 7.18964V6.27537L6.08496 6.27536L6.08496 6.27536V4.44678Z"
                                                fill="currentColor"
                                            />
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
                                    :class="
                                        sec.key === 'featured' ? 'featured-grid' : 'rotation-grid'
                                    "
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
        </div>

        <!-- LCU 专属单行极简暗金备案底栏 -->
        <footer class="lcu-mini-footer">
            <span>© 2024 BreadJ</span>
            <span class="mini-footer-dot" aria-hidden="true">·</span>
            <a href="https://beian.miit.gov.cn" target="_blank" rel="noreferrer">
                粤ICP备2024167887号-2
            </a>
            <span class="mini-footer-dot" aria-hidden="true">·</span>
            <a
                href="https://beian.mps.gov.cn/#/query/webSearch?code=44011102483768"
                target="_blank"
                rel="noreferrer"
            >
                粤公网安备44011102483768号
            </a>
            <span class="mini-footer-dot" aria-hidden="true">·</span>
            <a
                href="https://www.upyun.com/?utm_source=lianmeng&utm_medium=referral"
                target="_blank"
                rel="noreferrer"
            >
                又拍云 CDN
            </a>
            <span class="mini-footer-dot" aria-hidden="true">·</span>
            <a href="https://space.bilibili.com/307007305" target="_blank" rel="noreferrer">
                联系我们
            </a>
            <span class="mini-footer-dot" aria-hidden="true">·</span>
            <a-popover placement="topRight" trigger="hover">
                <template #content>
                    <div class="lcu-legal-popover">
                        <p>
                            游戏数据来自
                            <a href="https://communitydragon.org" target="_blank" rel="noreferrer">
                                CommunityDragon
                            </a>
                            、
                            <a
                                href="https://leagueoflegends.fandom.com/"
                                target="_blank"
                                rel="noreferrer"
                            >
                                League of Legends Wiki
                            </a>
                            与
                            <a href="https://lol.qq.com/" target="_blank" rel="noreferrer">
                                英雄联盟官网
                            </a>
                            。
                        </p>
                        <p>
                            BreadJ was created under Riot Games'
                            <a
                                href="https://www.riotgames.com/en/legal"
                                target="_blank"
                                rel="noreferrer"
                            >
                                "Legal Jibber Jabber"
                            </a>
                            policy using assets owned by Riot Games. Riot Games does not endorse or
                            sponsor this project.
                        </p>
                    </div>
                </template>
                <button type="button" class="mini-footer-legal-btn">数据与免责声明</button>
            </a-popover>
        </footer>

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
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    box-sizing: border-box;
    width: 100%;
    height: 100vh;
    padding: 10px 20px 8px;
    overflow: hidden;
    background: #02060c;
}

.lcu-stage-ambient {
    position: absolute;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    pointer-events: none;
}

.lcu-stage-ambient-img {
    position: absolute;
    inset: -24px;
    background-repeat: no-repeat;
    background-position: center;
    background-size: cover;
    transform: scale(1.08);
    opacity: 0.92;
    filter: blur(44px) saturate(1.15) brightness(0.24);
}

.lcu-stage-ambient-glow {
    position: absolute;
    inset: 0;
    background: radial-gradient(
            68% 48% at 50% 8%,
            rgb(200 155 60 / 11%) 0%,
            rgb(10 28 52 / 22%) 42%,
            rgb(2 6 12 / 84%) 100%
        ),
        linear-gradient(180deg, rgb(2 6 12 / 55%) 0%, transparent 22%, rgb(2 6 12 / 78%) 100%);
}

.lcu-top-bar {
    position: relative;
    z-index: 2;
    display: flex;
    flex-shrink: 0;
    gap: 12px;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    max-width: 1055px;
    height: 36px;
    color: #a09b8c;
    font-size: 12px;
}

.lcu-top-left {
    display: flex;
    gap: 10px;
    align-items: center;
    min-width: 0;
}

.lcu-brand-btn {
    display: inline-flex;
    gap: 8px;
    align-items: center;
    padding: 0;
    color: #f0e6d2;
    font-weight: 600;
    font-size: 14px;
    font-family: 'LoL Display', 'LoL Display CN', 'Microsoft YaHei', serif;
    letter-spacing: 0.05em;
    background: transparent;
    border: none;
    cursor: pointer;
    transition: color 140ms ease;

    &:hover {
        color: #c8aa6e;
    }
}

.lcu-brand-logo {
    flex-shrink: 0;
    width: 18px;
    height: 18px;
}

.lcu-brand-title {
    white-space: nowrap;
}

.lcu-top-sep {
    flex-shrink: 0;
    width: 1px;
    height: 12px;
    background: rgb(200 170 110 / 28%);
}

.lcu-update-time {
    overflow: hidden;
    color: #858074;
    font-size: 11px;
    white-space: nowrap;
    text-overflow: ellipsis;
}

.lcu-top-right {
    display: flex;
    flex-shrink: 0;
    gap: 8px;
    align-items: center;
}

.lcu-settings-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    padding: 0;
    color: #cdbe91;
    font-size: 14px;
    background: rgb(9 18 30 / 82%);
    border: 1px solid rgb(120 90 40 / 68%);
    border-radius: 3px;
    cursor: pointer;
    transition: all 140ms ease;

    &:hover {
        color: #f0e6d2;
        background: rgb(30 35 40 / 95%);
        border-color: #c8aa6e;
    }
}

.lcu-window-wrap {
    position: relative;
    z-index: 2;
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-height: 0;
    padding: 6px 0;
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
    box-shadow: 0 0 0 1px rgb(200 170 110 / 32%), 0 24px 64px rgb(0 0 0 / 84%);

    &::before {
        position: absolute;
        top: 0;
        right: 12%;
        left: 12%;
        z-index: 20;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgb(240 230 210 / 55%) 50%, transparent);
        content: '';
        pointer-events: none;
    }

    &.is-fixed {
        --lcu-grid-width: 800px;

        width: 1055px;
        max-width: 100%;
        height: min(639px, 100%);
    }

    &.is-fluid {
        width: 100%;
        max-width: 1319px;
        height: 100%;
        min-height: 0;
    }
}

.lcu-mini-footer {
    position: relative;
    z-index: 2;
    display: flex;
    flex-shrink: 0;
    flex-wrap: wrap;
    gap: 4px 8px;
    align-items: center;
    justify-content: center;
    width: 100%;
    max-width: 1055px;
    min-height: 24px;
    padding-top: 2px;
    color: #7c776b;
    font-size: 11px;
    line-height: 16px;

    a {
        color: #8f8a7d;
        text-decoration: none;
        transition: color 140ms ease;

        &:hover {
            color: #cdbe91;
        }
    }
}

.mini-footer-dot {
    color: rgb(200 170 110 / 35%);
}

.mini-footer-legal-btn {
    padding: 0;
    color: #a89566;
    font-size: 11px;
    line-height: 16px;
    background: transparent;
    border: none;
    cursor: pointer;
    transition: color 140ms ease;

    &:hover {
        color: #f0e6d2;
    }
}

.lcu-stage-page.is-fluid-stage {
    .lcu-top-bar,
    .lcu-mini-footer {
        max-width: 1319px;
    }
}

/* 顶部 36px 二级子导航（对齐 Riot .shoppefront-header: 6px padding-top + 30px 内容区） */
.lcu-sub-header {
    position: relative;
    z-index: 10;
    display: flex;
    flex-shrink: 0;
    align-items: center;
    justify-content: space-between;
    box-sizing: border-box;
    height: 36px;
    padding: 6px 23px 0 30px;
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
    margin: 12px 0 10px 15px;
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

/* 右侧内容滚动区（精确 1055px 对齐：216 + 16 + 800 + 12 + 11 = 1055px，596px 净高 + 7px 底部留白） */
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
        margin-top: 12px;
        margin-bottom: 14px;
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
    gap: 6px;
    align-items: center;
    margin: 0 0 0 1px;
    padding: 6px 10px 6px 11px;
    color: #a09b8c;
    font-weight: 400;
    font-size: 12px;
    font-family: var(--font-body);
    line-height: 16px;
    letter-spacing: 0.025em;
    -webkit-font-smoothing: subpixel-antialiased;

    svg {
        flex-shrink: 0;
        width: 13px;
        height: 13px;
        margin: 0 2px 0 -2px;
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
    width: var(--lcu-grid-width, auto);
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
    .lcu-stage-page {
        justify-content: flex-start;
        height: auto;
        min-height: 100vh;
        overflow: visible;
    }

    .lcu-window-wrap {
        display: block;
        flex: none;
        padding: 8px 0 12px;
    }

    .lol-mythic-lcu {
        background-position: center top;
        background-size: cover;
    }

    .lol-mythic-lcu.is-fixed,
    .lol-mythic-lcu.is-fluid {
        --lcu-grid-width: auto;

        width: 100%;
        height: auto;
        min-height: 560px;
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
        padding: 8px 10px 18px;
    }

    .lcu-top-bar {
        flex-wrap: wrap;
        gap: 6px 10px;
        height: auto;
    }

    .lcu-top-sep,
    .lcu-update-time {
        display: none;
    }

    .lcu-top-right {
        margin-left: auto;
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

<style lang="scss">
.lcu-settings-panel {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 240px;
    padding: 4px 2px;
    color: #f0e6d2;
    font-size: 12px;
}

.lcu-setting-item {
    display: flex;
    flex-direction: column;
    gap: 6px;

    &.is-inline {
        flex-direction: row;
        align-items: center;
        padding-top: 4px;
        border-top: 1px solid rgb(200 170 110 / 18%);
    }
}

.lcu-setting-label {
    color: #a09b8c;
    font-size: 11px;
    letter-spacing: 0.04em;
}

.lcu-legal-popover {
    max-width: 340px;
    color: #a09b8c;
    font-size: 12px;
    line-height: 18px;

    p {
        margin: 0 0 8px;

        &:last-child {
            margin-bottom: 0;
        }
    }

    a {
        color: #cdbe91;
        text-decoration: none;

        &:hover {
            color: #f0e6d2;
            text-decoration: underline;
        }
    }
}

@media (max-width: 1024px) {
    .lcu-layout-mode-control {
        display: none;
    }
}
</style>
