<script setup lang="ts">
import { ref, reactive, h, onMounted, computed } from 'vue'
import type { AnchorProps } from 'ant-design-vue'
import { useSystemStore } from '@/store/modules/SystemStore'
import { theme } from 'ant-design-vue'

const { useToken } = theme
const { token } = useToken()

const marginToken = computed(() => token.value.margin)

const systemStore = useSystemStore()

const themeVariables = computed(() => {
    return {
        '--colorBgContainer': token.value.colorBgContainer,
        '--borderRadiusLG': token.value.borderRadiusLG,
        '--margin': token.value.margin,
        '--bgOpacity': systemStore.bgOpacity
    }
})

const scrollContainer = ref<HTMLElement | null>(null)
const footerContainer = ref<HTMLElement | null>(null)

const handleClick: AnchorProps['onClick'] = (e, link) => {
    e.preventDefault()
    console.log(link)
}

const websiteCardList = ref(null)

// card点击事件，参数是href,打开一个新tab页
const cardClick = (href: string) => {
    window.open(href, '_blank')
}

const websiteData = ref(null)

const getWebsiteData = async () => {
    const url = new URL('/website.json', import.meta.url).href

    const res = await fetch(url)
    const data = await res.json()

    websiteData.value = data

    websiteCardList.value = data.map((item) => item.children).flat()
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
    <a-flex align="flex-start" :gap="marginToken" :style="themeVariables">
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
                    @click="cardClick(site.href)"
                >
                    <a-card-meta :title="site.title">
                        <template #avatar>
                            <a-avatar
                                shape="square"
                                size="large"
                                :src="`https://api.ekumao.com/api/favicon?url=${site.href}`"
                            />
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
