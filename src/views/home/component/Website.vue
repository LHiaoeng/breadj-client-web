<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { AnchorProps } from 'antdv-next'
import { theme, useBreakpoint } from 'antdv-next'
import { storeToRefs } from 'pinia'
import { LinkOutlined } from '@antdv-next/icons'
import useCustomShortcutStore from '@/store/modules/CustomShortcutStore'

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

const { useToken } = theme
const { token } = useToken()
const screens = useBreakpoint()

const isMobile = computed(() => !screens.value.md)
const marginToken = computed(() => (isMobile.value ? 12 : token.value.margin))

const scrollContainer = ref<HTMLElement | null>(null)
const websiteCardList = ref<WebsiteCard[]>([])
const websiteData = ref<WebsiteCategory[]>([])

const getScrollContainer = () => scrollContainer.value || window

const horizontalAnchorItems = computed<AnchorProps['items']>(() =>
    websiteData.value.map((category) => ({
        key: category.key,
        href: category.href || (category.children[0]?.href ?? ''),
        title: category.title
    }))
)

const anchorMaxHeight = computed(() => 'calc(100dvh - 220px)')

const handleClick: AnchorProps['onClick'] = (e) => {
    e.preventDefault()
}

const getWebsiteData = async () => {
    const url = new URL('/website.json', import.meta.url).href
    const res = await fetch(url)
    const data: WebsiteCategory[] = await res.json()

    websiteData.value = data
    websiteCardList.value = data.flatMap((item: WebsiteCategory) => item.children)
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

onMounted(() => {
    getWebsiteData()
    scrollContainer.value = document.querySelector('.scrollCont')
})
</script>

<template>
    <div class="website-layout" :style="{ gap: `${marginToken}px` }">
        <div v-if="!isMobile && websiteData.length > 0" class="leftCont">
            <a-anchor
                :affix="false"
                :get-container="getScrollContainer"
                :items="websiteData"
                :classes="{ root: 'anchor-wrapper' }"
                :styles="{ root: { maxHeight: anchorMaxHeight } }"
                @click="handleClick"
            />
        </div>

        <div v-if="isMobile && horizontalAnchorItems.length > 0" class="mobile-anchor-bar">
            <a-anchor
                direction="horizontal"
                :affix="false"
                :target-offset="64"
                :get-container="getScrollContainer"
                :items="horizontalAnchorItems"
                @click="handleClick"
            />
        </div>

        <div class="rightCont" :style="{ gap: `${marginToken}px` }">
            <a-card
                v-for="item in websiteCardList"
                :key="item.key"
                :id="`websiteCard${item.key}`"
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

    :deep(.anchor-wrapper) {
        width: 168px;
        margin-block-start: 0;
        padding: 12px 16px 12px 12px;
        overflow: hidden;
        overflow-y: auto;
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
    display: flex;
    flex: 1;
    flex-direction: column;
    min-width: 0;
    width: 100%;

    .itemCard {
        background: var(--colorBgContainer);
        border: 1px solid var(--colorBorderSecondary);
        border-radius: calc(var(--borderRadiusLG, 8) * 1px);
        backdrop-filter: blur(12px) saturate(140%);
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

        :deep(.anchor-wrapper) {
            width: 136px;
            padding: 10px 12px 10px 10px;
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
