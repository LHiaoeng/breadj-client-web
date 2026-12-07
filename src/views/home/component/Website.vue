<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import type { ComponentPublicInstance } from 'vue'
import type { AnchorProps } from 'antdv-next'
import { theme, useBreakpoint } from 'antdv-next'
import { storeToRefs } from 'pinia'
import { LinkOutlined, RightOutlined } from '@antdv-next/icons'
import useCustomShortcutStore from '@/store/modules/CustomShortcutStore'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'
import { useSystemStore } from '@/store/modules/SystemStore'
import Footer from '@/views/home/component/Footer.vue'

interface Website {
    title: string
    href: string
    key?: string
    icon?: string
}

interface WebsiteCard {
    key: string
    href: string
    title: string
    websiteList: Website[]
}

interface WebsiteCategory {
    key: string
    title: string
    href?: string
    children: WebsiteCard[]
}

const customShortcutStore = useCustomShortcutStore()
const { shortcuts } = storeToRefs(customShortcutStore)
const mainLayoutStore = useMainLayoutStore()
const { isShowSearchComponent } = storeToRefs(mainLayoutStore)
const systemStore = useSystemStore()
const { compactStyle } = storeToRefs(systemStore)

const { useToken } = theme
const { token } = useToken()
const screens = useBreakpoint()

const isMobile = computed(() => !screens.value.md)
const marginToken = computed(() => (isMobile.value ? 12 : token.value.margin))
const mobileAnchorTargetOffset = computed(() => (compactStyle.value ? 48 : 56))

const scrollContainer = ref<HTMLElement | null>(null)
const websiteCardList = ref<WebsiteCard[]>([])
const websiteData = ref<WebsiteCategory[]>([])
const leftAnchorWrapperRef = ref<HTMLElement | null>(null)
const mobileAnchorBarRef = ref<HTMLElement | null>(null)
const rightContRef = ref<HTMLElement | null>(null)
const leftHasScrollTop = ref(false)
const leftHasScrollBottom = ref(false)
const activeCardKey = ref<string>('')
const expandedCategoryKey = ref<string>('')

const cardToCategoryMap = computed(() => {
    const map = new Map<string, string>()
    websiteData.value.forEach((category) => {
        category.children.forEach((child) => {
            map.set(child.key, category.key)
        })
    })
    return map
})

const cardRefs: (HTMLElement | null)[] = []
let cardRafId: number | null = null
let reducedMotionQuery: MediaQueryList | null = null
let anchorResizeObserver: ResizeObserver | null = null
let observedAnchorWrapper: HTMLElement | null = null
let isReducedMotion = false
let manualNavLockUntil = 0

const setCardRef = (el: Element | ComponentPublicInstance | null, index: number) => {
    if (el instanceof HTMLElement) {
        cardRefs[index] = el
    } else if (el && '$el' in el && el.$el instanceof HTMLElement) {
        cardRefs[index] = el.$el
    } else {
        cardRefs[index] = null
    }
}

const updateLeftScrollHints = () => {
    const wrapper = leftAnchorWrapperRef.value
    if (!wrapper) {
        leftHasScrollTop.value = false
        leftHasScrollBottom.value = false
        return
    }
    leftHasScrollTop.value = wrapper.scrollTop > 4
    leftHasScrollBottom.value = wrapper.scrollTop + wrapper.clientHeight < wrapper.scrollHeight - 4
}

const scrollActiveLeftItemIntoView = async () => {
    await nextTick()
    const wrapper = leftAnchorWrapperRef.value
    if (!wrapper) return
    const activeEl = wrapper.querySelector<HTMLElement>('[data-active-nav="true"]')
    if (activeEl && wrapper.scrollHeight > wrapper.clientHeight) {
        const activeRect = activeEl.getBoundingClientRect()
        const wrapperRect = wrapper.getBoundingClientRect()
        const offsetTopInWrapper = activeRect.top - wrapperRect.top + wrapper.scrollTop
        const comfortMargin = 32
        if (
            offsetTopInWrapper < wrapper.scrollTop + comfortMargin ||
            offsetTopInWrapper + activeRect.height >
                wrapper.scrollTop + wrapper.clientHeight - comfortMargin
        ) {
            const targetTop = Math.max(
                0,
                offsetTopInWrapper - wrapper.clientHeight / 2 + activeRect.height / 2
            )
            wrapper.scrollTo({
                top: targetTop,
                behavior: isReducedMotion ? 'auto' : 'smooth'
            })
        }
    }
    updateLeftScrollHints()
}

const handleLeftTransitionEnd = (event: TransitionEvent) => {
    if (event.propertyName === 'grid-template-rows') {
        scrollActiveLeftItemIntoView()
    }
}

const getMobileBarOffset = () => {
    if (!isMobile.value) return 0
    const barHeight = mobileAnchorBarRef.value?.offsetHeight
    if (barHeight && barHeight > 0) {
        return barHeight + marginToken.value
    }
    return mobileAnchorTargetOffset.value
}

const updateCardExit = () => {
    cardRafId = null
    const containerEl = scrollContainer.value
    const rightContEl = rightContRef.value
    if (!containerEl || !rightContEl) return

    const containerRect = containerEl.getBoundingClientRect()
    const exitLineY = containerRect.top + getMobileBarOffset()
    const rightContTop = rightContEl.getBoundingClientRect().top
    const count = websiteCardList.value.length
    const remainingScroll =
        containerEl.scrollHeight - containerEl.scrollTop - containerEl.clientHeight
    const isAtBottom = remainingScroll <= 2 && containerEl.scrollTop > 0
    let detectedActiveKey = websiteCardList.value[0]?.key ?? ''
    let isCurrentActiveVisible = false

    for (let i = 0; i < count; i += 1) {
        const cardEl = cardRefs[i]
        if (cardEl) {
            const naturalTop = rightContTop + cardEl.offsetTop
            const cardHeight = cardEl.offsetHeight
            const naturalBottom = naturalTop + cardHeight
            const cardKey = websiteCardList.value[i].key

            if (naturalTop <= exitLineY + 28) {
                detectedActiveKey = cardKey
            }

            if (
                cardKey === activeCardKey.value &&
                naturalTop >= exitLineY - 2 &&
                naturalBottom <= containerRect.bottom + 8
            ) {
                isCurrentActiveVisible = true
            }

            if (naturalTop >= exitLineY) {
                cardEl.style.transform = ''
                cardEl.style.opacity = ''
                cardEl.style.pointerEvents = ''
            } else if (naturalBottom <= exitLineY) {
                cardEl.style.opacity = '0'
                cardEl.style.pointerEvents = 'none'
                cardEl.style.transform = isReducedMotion
                    ? ''
                    : 'perspective(900px) rotateX(7deg) scale(0.945)'
            } else {
                const progress = Math.min(
                    1,
                    Math.max(0, (exitLineY - naturalTop) / Math.max(cardHeight, 60))
                )
                const opacity = Math.max(0, 1 - progress ** 1.35)
                cardEl.style.opacity = opacity.toFixed(3)
                cardEl.style.pointerEvents = progress > 0.7 ? 'none' : ''

                if (isReducedMotion) {
                    cardEl.style.transform = ''
                } else {
                    const scale = 1 - progress * 0.055
                    const rotateX = progress * 7
                    cardEl.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(
                        2
                    )}deg) scale(${scale.toFixed(4)})`
                }
            }
        }
    }

    if (isAtBottom && count > 0) {
        detectedActiveKey = isCurrentActiveVisible
            ? activeCardKey.value
            : websiteCardList.value[count - 1].key
    }

    if (
        Date.now() >= manualNavLockUntil &&
        detectedActiveKey &&
        detectedActiveKey !== activeCardKey.value
    ) {
        activeCardKey.value = detectedActiveKey
        const nextCategory = cardToCategoryMap.value.get(detectedActiveKey)
        if (nextCategory && nextCategory !== expandedCategoryKey.value) {
            expandedCategoryKey.value = nextCategory
        }
        scrollActiveLeftItemIntoView()
    }
}

const scheduleCardUpdate = () => {
    if (cardRafId !== null) return
    cardRafId = window.requestAnimationFrame(updateCardExit)
}

const detachLeftAnchorListener = () => {
    if (observedAnchorWrapper) {
        observedAnchorWrapper.removeEventListener('scroll', updateLeftScrollHints)
        anchorResizeObserver?.unobserve(observedAnchorWrapper)
        observedAnchorWrapper = null
    }
}

const bindLeftAnchorListener = () => {
    detachLeftAnchorListener()
    const wrapper = leftAnchorWrapperRef.value
    if (wrapper) {
        observedAnchorWrapper = wrapper
        wrapper.addEventListener('scroll', updateLeftScrollHints, { passive: true })
        anchorResizeObserver?.observe(wrapper)
    }
    updateLeftScrollHints()
}

const scrollToCard = (cardKey: string) => {
    const containerEl = scrollContainer.value
    const rightContEl = rightContRef.value
    const cardIndex = websiteCardList.value.findIndex((item) => item.key === cardKey)
    const cardEl = cardIndex >= 0 ? cardRefs[cardIndex] : null
    if (!containerEl || !rightContEl || !cardEl) return

    activeCardKey.value = cardKey
    const parentCategory = cardToCategoryMap.value.get(cardKey)
    if (parentCategory) {
        expandedCategoryKey.value = parentCategory
    }
    manualNavLockUntil = Date.now() + 500

    const targetTop = Math.max(
        0,
        rightContEl.getBoundingClientRect().top +
            cardEl.offsetTop -
            containerEl.getBoundingClientRect().top +
            containerEl.scrollTop -
            getMobileBarOffset()
    )
    containerEl.scrollTo({
        top: targetTop,
        behavior: isReducedMotion ? 'auto' : 'smooth'
    })
    scrollActiveLeftItemIntoView()
}

const handleCategoryHeaderClick = (category: WebsiteCategory) => {
    if (expandedCategoryKey.value === category.key) {
        expandedCategoryKey.value = ''
        return
    }
    expandedCategoryKey.value = category.key
    const firstChild = category.children[0]
    if (firstChild) {
        scrollToCard(firstChild.key)
    }
}

const handleMobileAnchorChange = async () => {
    await nextTick()
    const bar = mobileAnchorBarRef.value
    const scrollWrap =
        bar?.querySelector<HTMLElement>('.ant-anchor') ??
        bar?.querySelector<HTMLElement>('.ant-anchor-wrapper') ??
        bar
    const activeEl = bar?.querySelector<HTMLElement>('.ant-anchor-link-title-active')
    if (scrollWrap && activeEl && scrollWrap.scrollWidth > scrollWrap.clientWidth) {
        const activeRect = activeEl.getBoundingClientRect()
        const wrapRect = scrollWrap.getBoundingClientRect()
        const offsetLeftInWrap = activeRect.left - wrapRect.left + scrollWrap.scrollLeft
        const targetLeft = Math.max(
            0,
            offsetLeftInWrap - scrollWrap.clientWidth / 2 + activeRect.width / 2
        )
        scrollWrap.scrollTo({
            left: targetLeft,
            behavior: isReducedMotion ? 'auto' : 'smooth'
        })
    }
}

const handleResize = () => {
    updateLeftScrollHints()
    scheduleCardUpdate()
}

const handleReducedMotionChange = (event: MediaQueryListEvent) => {
    isReducedMotion = event.matches
    scheduleCardUpdate()
}

const getScrollContainer = () => scrollContainer.value || window

const horizontalAnchorItems = computed<AnchorProps['items']>(() =>
    websiteData.value.map((category) => ({
        key: category.key,
        href: category.href || (category.children[0]?.href ?? ''),
        title: category.title
    }))
)

const anchorMaxHeight = computed(() =>
    isShowSearchComponent.value
        ? 'calc(100dvh - 88px - (var(--controlHeightLG, 40) * 1px) - (var(--margin, 16) * 1px))'
        : 'calc(100dvh - 80px)'
)

const handleClick: AnchorProps['onClick'] = (e) => {
    e.preventDefault()
}

const getWebsiteData = async () => {
    const url = new URL('/website.json', import.meta.url).href
    const res = await fetch(url)
    const data: WebsiteCategory[] = await res.json()

    websiteData.value = data
    websiteCardList.value = data.flatMap((item: WebsiteCategory) => item.children)
    activeCardKey.value = websiteCardList.value[0]?.key ?? ''
    expandedCategoryKey.value = data[0]?.key ?? ''
    await nextTick()
    bindLeftAnchorListener()
    scheduleCardUpdate()
}

const addShortcut = (site: Website) => {
    if (!shortcuts.value.some((item) => item.url === site.href)) {
        customShortcutStore.addShortcut({ title: site.title, url: site.href, icon: site.icon })
    }
}

const cardClick = (site: Website) => {
    addShortcut(site)
    window.open(site.href, '_blank')
}

watch([isMobile, compactStyle, isShowSearchComponent], async () => {
    await nextTick()
    bindLeftAnchorListener()
    scheduleCardUpdate()
})

onMounted(() => {
    if (typeof window.matchMedia === 'function') {
        reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
        isReducedMotion = reducedMotionQuery.matches
        reducedMotionQuery.addEventListener?.('change', handleReducedMotionChange)
    }

    scrollContainer.value = document.querySelector('.scrollCont')
    scrollContainer.value?.addEventListener('scroll', scheduleCardUpdate, { passive: true })
    window.addEventListener('resize', handleResize, { passive: true })

    if (typeof ResizeObserver === 'function') {
        anchorResizeObserver = new ResizeObserver(() => {
            updateLeftScrollHints()
            scheduleCardUpdate()
        })
        if (scrollContainer.value) {
            anchorResizeObserver.observe(scrollContainer.value)
        }
    }

    getWebsiteData()
})

onUnmounted(() => {
    if (cardRafId !== null) {
        window.cancelAnimationFrame(cardRafId)
        cardRafId = null
    }
    detachLeftAnchorListener()
    anchorResizeObserver?.disconnect()
    anchorResizeObserver = null
    scrollContainer.value?.removeEventListener('scroll', scheduleCardUpdate)
    window.removeEventListener('resize', handleResize)
    reducedMotionQuery?.removeEventListener?.('change', handleReducedMotionChange)
})
</script>

<template>
    <div
        class="website-layout"
        :class="{ 'is-compact': compactStyle }"
        :style="{ gap: `${marginToken}px` }"
    >
        <div
            v-if="!isMobile && websiteData.length > 0"
            class="leftCont"
            :class="{
                'has-scroll-top': leftHasScrollTop,
                'has-scroll-bottom': leftHasScrollBottom
            }"
        >
            <nav
                ref="leftAnchorWrapperRef"
                class="anchor-wrapper category-accordion"
                aria-label="网站分类导航"
                :style="{ maxHeight: anchorMaxHeight }"
                @transitionend="handleLeftTransitionEnd"
            >
                <div
                    v-for="category in websiteData"
                    :key="category.key"
                    class="category-group"
                    :class="{
                        'is-expanded': expandedCategoryKey === category.key,
                        'is-active-group': cardToCategoryMap.get(activeCardKey) === category.key
                    }"
                >
                    <button
                        type="button"
                        class="category-header"
                        :aria-expanded="expandedCategoryKey === category.key"
                        :data-active-nav="
                            cardToCategoryMap.get(activeCardKey) === category.key &&
                            expandedCategoryKey !== category.key
                                ? 'true'
                                : undefined
                        "
                        @click="handleCategoryHeaderClick(category)"
                    >
                        <span class="category-title">{{ category.title }}</span>
                        <RightOutlined class="category-chevron" />
                    </button>

                    <div class="category-children">
                        <div class="category-children-inner">
                            <div class="category-sub-list">
                                <button
                                    v-for="child in category.children"
                                    :key="child.key"
                                    type="button"
                                    class="sub-item"
                                    :class="{ 'is-active': activeCardKey === child.key }"
                                    :data-active-nav="
                                        activeCardKey === child.key ? 'true' : undefined
                                    "
                                    @click="scrollToCard(child.key)"
                                >
                                    <span class="sub-title">{{ child.title }}</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>
        </div>

        <div
            v-if="isMobile && horizontalAnchorItems.length > 0"
            ref="mobileAnchorBarRef"
            class="mobile-anchor-bar"
        >
            <a-anchor
                direction="horizontal"
                :affix="false"
                :target-offset="mobileAnchorTargetOffset"
                :get-container="getScrollContainer"
                :items="horizontalAnchorItems"
                @click="handleClick"
                @change="handleMobileAnchorChange"
            />
        </div>

        <div ref="rightContRef" class="rightCont" :style="{ gap: `${marginToken}px` }">
            <a-card
                v-for="(item, index) in websiteCardList"
                :key="item.key"
                :id="`websiteCard${item.key}`"
                :ref="(el) => setCardRef(el, index)"
                :title="item.title"
                size="small"
                variant="borderless"
                class="itemCard"
            >
                <div class="website-grid">
                    <button
                        v-for="site in item.websiteList"
                        :key="site.key || site.href"
                        type="button"
                        class="website-item"
                        :title="site.title"
                        @click="cardClick(site)"
                    >
                        <span class="site-icon">
                            <IconFont v-if="site.icon" :type="site.icon" />
                            <LinkOutlined v-else />
                        </span>
                        <span class="site-title">{{ site.title }}</span>
                    </button>
                </div>
            </a-card>

            <div v-if="websiteCardList.length > 0" class="footer-deck-card">
                <Footer />
            </div>
        </div>
    </div>
</template>

<style scoped lang="scss">
.website-layout {
    display: flex;
    align-items: flex-start;
    width: 100%;
}

.leftCont {
    position: sticky;
    top: 0;
    z-index: 2;
    flex: 0 0 168px;
    align-self: flex-start;
    width: 168px;

    &::before,
    &::after {
        position: absolute;
        inset-inline: 1px;
        z-index: 3;
        height: 18px;
        opacity: 0;
        transition: opacity 0.2s ease;
        pointer-events: none;
        content: '';
    }

    &::before {
        top: 1px;
        background: linear-gradient(to bottom, rgba(0, 0, 0, 0.1), transparent);
        border-radius: calc(var(--borderRadiusLG, 8) * 1px) calc(var(--borderRadiusLG, 8) * 1px) 0 0;
    }

    &::after {
        bottom: 1px;
        background: linear-gradient(to top, rgba(0, 0, 0, 0.1), transparent);
        border-radius: 0 0 calc(var(--borderRadiusLG, 8) * 1px) calc(var(--borderRadiusLG, 8) * 1px);
    }

    &.has-scroll-top::before {
        opacity: 1;
    }

    &.has-scroll-bottom::after {
        opacity: 1;
    }

    .anchor-wrapper {
        width: 168px;
        margin-block-start: 0;
        padding: 10px 8px;
        overflow: hidden;
        overflow-y: auto;
        overscroll-behavior: contain;
        background: var(--colorBgContainer);
        border: 1px solid var(--colorBorderSecondary);
        border-radius: calc(var(--borderRadiusLG, 8) * 1px);
        backdrop-filter: blur(12px) saturate(140%);
        scrollbar-width: thin;
        scrollbar-color: rgba(136, 136, 136, 0.45) transparent;

        &::-webkit-scrollbar {
            width: 4px;
        }

        &::-webkit-scrollbar-track {
            background-color: transparent;
        }

        &::-webkit-scrollbar-thumb {
            background-color: rgba(136, 136, 136, 0.45);
            border-radius: 999px;
        }

        &::-webkit-scrollbar-thumb:hover {
            background-color: rgba(136, 136, 136, 0.75);
        }
    }

    .category-accordion {
        display: flex;
        flex-direction: column;
        gap: 2px;
    }

    .category-group {
        .category-header {
            display: flex;
            gap: 6px;
            align-items: center;
            justify-content: space-between;
            width: 100%;
            padding: 6px 8px;
            color: var(--colorText);
            font-weight: 500;
            font-size: 13.5px;
            line-height: 1.4;
            text-align: left;
            background: transparent;
            border: none;
            border-radius: calc(var(--borderRadius, 6) * 1px);
            cursor: pointer;
            transition: background-color 0.18s ease, color 0.18s ease;

            &:hover {
                background: var(--colorFillTertiary);
            }
        }

        .category-title {
            flex: 1;
            min-width: 0;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
        }

        .category-chevron {
            flex-shrink: 0;
            color: var(--colorTextSecondary);
            font-size: 10px;
            transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), color 0.18s ease;
        }

        .category-children {
            display: grid;
            grid-template-rows: 0fr;
            opacity: 0;
            transition: grid-template-rows 0.24s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease;
        }

        .category-children-inner {
            overflow: hidden;
        }

        .category-sub-list {
            display: flex;
            flex-direction: column;
            gap: 2px;
            margin: 2px 0 4px 10px;
            padding-left: 8px;
            border-left: 1px solid var(--colorBorderSecondary);
        }

        .sub-item {
            position: relative;
            display: flex;
            align-items: center;
            width: 100%;
            padding: 5px 8px;
            color: var(--colorTextSecondary);
            font-size: 13px;
            line-height: 1.35;
            text-align: left;
            background: transparent;
            border: none;
            border-radius: calc(var(--borderRadius, 6) * 1px);
            cursor: pointer;
            transition: background-color 0.18s ease, color 0.18s ease;

            &:hover {
                color: var(--colorText);
                background: var(--colorFillTertiary);
            }

            &.is-active {
                color: var(--primaryColor);
                font-weight: 500;
                background: color-mix(in srgb, var(--primaryColor) 12%, transparent);

                &::before {
                    position: absolute;
                    top: 5px;
                    bottom: 5px;
                    left: -9.5px;
                    width: 2px;
                    background: var(--primaryColor);
                    border-radius: 999px;
                    content: '';
                }
            }
        }

        .sub-title {
            flex: 1;
            min-width: 0;
            overflow: hidden;
            white-space: nowrap;
            text-overflow: ellipsis;
        }

        &.is-active-group {
            .category-header {
                color: var(--primaryColor);
                font-weight: 600;
            }

            .category-chevron {
                color: var(--primaryColor);
            }
        }

        &.is-expanded {
            .category-chevron {
                transform: rotate(90deg);
            }

            .category-children {
                grid-template-rows: 1fr;
                opacity: 1;
            }
        }
    }
}

@media (prefers-reduced-motion: reduce) {
    .leftCont {
        .category-group {
            .category-chevron,
            .category-children {
                transition: none;
            }
        }
    }
}

.mobile-anchor-bar {
    position: sticky;
    top: 0;
    z-index: 5;
    width: 100%;
    padding: 6px 12px;
    background: var(--colorBgContainer);
    border: 1px solid var(--colorBorderSecondary);
    border-radius: calc(var(--borderRadiusLG, 8) * 1px);
    backdrop-filter: blur(12px) saturate(140%);

    :deep(.ant-anchor-wrapper) {
        margin-block-start: 0;
        padding-block-start: 0;
        overflow: visible;

        &::before {
            display: none;
        }
    }

    :deep(.ant-anchor) {
        flex-wrap: nowrap;
        white-space: nowrap;
    }
}

.rightCont {
    position: relative;
    z-index: 1;
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
    width: 100%;
    padding-bottom: calc(24px + env(safe-area-inset-bottom, 0px));

    .itemCard {
        position: relative;
        background: var(--colorBgContainer);
        border: 1px solid var(--colorBorderSecondary);
        border-radius: calc(var(--borderRadiusLG, 8) * 1px);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
        backdrop-filter: blur(12px) saturate(140%);
        transform-origin: center bottom;
        will-change: transform, opacity;
    }

    .footer-deck-card {
        position: relative;
        width: 100%;

        :deep(.footer) {
            padding: 0;
        }

        :deep(.wrapper) {
            box-shadow: 0 4px 18px rgba(0, 0, 0, 0.16);
        }
    }
}

.website-layout.is-compact {
    .leftCont {
        .anchor-wrapper {
            padding: 8px 6px;
        }

        .category-group {
            .category-header {
                padding: 4px 6px;
                font-size: 13px;
            }

            .sub-item {
                padding: 3px 6px;
                font-size: 12.5px;
            }
        }
    }

    .website-grid {
        gap: 6px;
    }

    .website-item {
        gap: 8px;
        padding: 7px 10px;

        .site-icon {
            font-size: 19px;
        }

        .site-title {
            font-size: 13px;
        }
    }
}

.website-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 8px;
}

.website-item {
    display: flex;
    gap: 10px;
    align-items: center;
    width: 100%;
    min-width: 0;
    padding: 10px 12px;
    color: var(--colorText);
    text-align: left;
    background: transparent;
    border: 1px solid transparent;
    border-radius: calc(var(--borderRadius, 6) * 1px);
    cursor: pointer;
    transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.15s ease;

    &:hover {
        background: var(--colorFillTertiary);
        border-color: var(--colorBorderSecondary);
    }

    &:active {
        transform: scale(0.98);
    }

    .site-icon {
        display: inline-flex;
        flex: 0 0 auto;
        align-items: center;
        justify-content: center;
        font-size: 22px;
        line-height: 1;
    }

    .site-title {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        font-size: 14px;
        white-space: nowrap;
        text-overflow: ellipsis;
    }
}

@media (max-width: 991px) {
    .leftCont {
        flex: 0 0 136px;
        width: 136px;

        .anchor-wrapper {
            width: 136px;
            padding: 8px 6px;
        }
    }

    .website-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }
}

@media (max-width: 767px) {
    .website-layout {
        flex-direction: column;
    }

    .rightCont {
        padding-bottom: calc(16px + env(safe-area-inset-bottom, 0px));

        .itemCard :deep(.ant-card-body) {
            padding: 8px 6px;
        }
    }

    .website-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 6px;
    }

    .website-item {
        gap: 8px;
        padding: 8px 6px;

        .site-icon {
            font-size: 20px;
        }

        .site-title {
            font-size: 13px;
        }
    }
}
</style>
