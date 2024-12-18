<script setup lang="ts">
import { ref, reactive, h, onMounted } from 'vue'
import type { CSSProperties } from 'vue'
import type { AnchorProps } from 'ant-design-vue'
import websiteData from '@/json/website.json'

const scrollContainer = ref<HTMLElement | null>(null)

const handleClick: AnchorProps['onClick'] = (e, link) => {
    e.preventDefault()
    console.log(link)
}

const websiteCardList = ref(null)

// card点击事件，参数是href,打开一个新tab页
const cardClick = (href: string) => {
    window.open(href, '_blank')
}

const getWebsiteData = async () => {
    const url = new URL('/website.json', import.meta.url).href

    const res = await fetch(url)
    const data = await res.json()

    websiteCardList.value = data.map((item) => item.children).flat()
}

onMounted(() => {
    getWebsiteData()
    scrollContainer.value = document.querySelector('.scrollCont')
})
</script>

<template>
    <a-flex align="flex-start" gap="large">
        <div class="leftCont">
            <a-anchor
                :get-container="() => scrollContainer"
                wrapper-class="anchorWrapper"
                @click="handleClick"
                :items="websiteData"
            ></a-anchor>
        </div>

        <a-flex class="rightCont" flex="1" vertical gap="large">
            <a-card
                :title="item.title"
                size="small"
                v-for="item in websiteCardList"
                :key="item.key"
                :id="`websiteCard${item.key}`"
                class="itemCard"
            >
                <a-card-grid
                    style="width: 20%; text-align: center"
                    v-for="site in item.websiteList"
                    :key="site.key"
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
        //width: 300px;
    }

    .webCont {
        flex: 1;
        background: blue;
    }
}

.leftCont {
    //width: 300px;

    :deep(.ant-affix) {
        z-index: 1;
    }

    :deep(.anchorWrapper) {
        background: rgba(255, 255, 255, 0.8);
        padding: 12px 24px 12px 12px;
        margin-block-start: 0;
        border-radius: 8px;
    }
}

.rightCont {
    .itemCard {
        background: rgba(255, 255, 255, 0.8);
    }
}
</style>
