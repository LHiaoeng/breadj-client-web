<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import type { AnchorProps } from 'ant-design-vue'
import { theme } from 'ant-design-vue'
import useCustomShortcutStore from '@/store/modules/CustomShortcutStore'
import { storeToRefs } from 'pinia'
import { LinkOutlined } from '@ant-design/icons-vue'

// 定义网站数据类型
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

const marginToken = computed(() => token.value.margin)

const scrollContainer = ref<HTMLElement | null>(null)
const footerContainer = ref<HTMLElement | null>(null)

const handleClick: AnchorProps['onClick'] = (e, link) => {
    e.preventDefault()
    console.log(link)
}

const websiteCardList = ref<WebsiteCard[]>([])
const websiteData = ref<WebsiteCategory[] | null>(null)

const getWebsiteData = async () => {
    const url = new URL('/website.json', import.meta.url).href

    const res = await fetch(url)
    const data: WebsiteCategory[] = await res.json()

    websiteData.value = data

    websiteCardList.value = data.map((item: WebsiteCategory) => item.children).flat()
}

const addShortcut = (site: Website) => {
    // 判断shortcuts中是否存在该网站
    console.log(shortcuts.value)

    if (!shortcuts.value.map((item) => item.url).includes(site.href)) {
        customShortcutStore.addShortcut({ title: site.title, url: site.href, icon: site.icon })
    }
}

// card点击事件，参数是href,打开一个新tab页
const cardClick = (site: Website) => {
    addShortcut(site)

    window.open(site.href, '_blank')
}

// 监控footer高度
const footerHeight = computed(() => {
    if (footerContainer.value) {
        return footerContainer.value.clientHeight
    }
    return 0
})

const anchorMaxHeight = computed(() => {
    return `calc(100vh - 200px - ${footerHeight.value}px)`
})

onMounted(() => {
    getWebsiteData()
    scrollContainer.value = document.querySelector('.scrollCont')
    footerContainer.value = document.querySelector('.footer')
})
</script>

<template>
    <a-flex align="flex-start" :gap="marginToken">
        <div class="leftCont">
            <a-anchor
                :get-container="() => scrollContainer"
                wrapper-class="anchorWrapper"
                @click="handleClick"
                :items="websiteData"
                :wrapper-style="{ 'max-height': anchorMaxHeight }"
            ></a-anchor>
        </div>

        <a-flex class="rightCont" flex="1" vertical :gap="marginToken">
            <a-card
                :title="item.title"
                size="small"
                v-for="item in websiteCardList"
                :key="item.key"
                :id="`websiteCard${item.key}`"
                class="itemCard"
            >
                <a-card-grid
                    style="width: 20%"
                    v-for="site in item.websiteList"
                    :key="site.key"
                    :title="site.title"
                    @click="cardClick(site)"
                >
                    <a-card-meta :title="site.title">
                        <template #avatar>
                            <IconFont
                                v-if="site.icon"
                                :style="{ fontSize: '24px' }"
                                :type="site.icon"
                            />
                            <LinkOutlined v-else />
                        </template>
                    </a-card-meta>
                </a-card-grid>
            </a-card>
        </a-flex>
    </a-flex>
</template>

<style scoped lang="scss">
.websitePan {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: flex-start;

    .anchorCont {
        background: red;
    }

    .webCont {
        flex: 1;
        background: blue;
    }
}

.leftCont {
    :deep(.ant-affix) {
        z-index: 1;
    }

    :deep(.anchorWrapper) {
        background: var(--colorBgContainer);
        padding: 12px 24px 12px 12px;
        margin-block-start: 0;
        border-radius: calc(var(--borderRadiusLG) * 1px);
        max-height: calc(100vh - 194px - 65px);
        overflow: hidden;
        overflow-y: auto;

        /* 设置滚动条的宽度 */
        ::-webkit-scrollbar {
            width: 4px; /* 垂直滚动条 */
        }

        /* 设置滚动条的轨道样式 */
        ::-webkit-scrollbar-track {
            background-color: #f0f0f0; /* 滚动条轨道颜色 */
            border-radius: 10px; /* 圆角轨道 */
        }

        /* 设置滚动条滑块样式 */
        ::-webkit-scrollbar-thumb {
            background-color: #888; /* 滑块的颜色 */
            border-radius: 10px; /* 圆角滑块 */
            border: 2px solid #f0f0f0; /* 滑块边框 */
        }

        /* 滚动条滑块在悬停时的样式 */
        ::-webkit-scrollbar-thumb:hover {
            background-color: #555; /* 悬停时滑块颜色 */
        }

        /* 对于 Firefox */
        scrollbar-width: thin; /* 设置滚动条的宽度 */
        scrollbar-color: #888 #f0f0f0; /* 滑块和轨道颜色 */

        /* 如果希望对某些元素单独应用，可以加上特定的选择器 */
        .some-element {
            overflow: auto;
        }
    }
}

.rightCont {
    .itemCard {
        .ant-card-grid {
            border-radius: calc(var(--borderRadiusLG) * 1px);
            &:hover {
                cursor: pointer;
            }
        }
    }
}
</style>
