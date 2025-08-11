<script setup lang="ts">
import { onMounted, reactive, ref, watchEffect } from 'vue'
import { ReloadOutlined, VerticalAlignTopOutlined } from '@ant-design/icons-vue'
import { getWeiboHot } from '@/api/news/weibo'
import { getBilibiliHot } from '@/api/news/bilibili'
import { getDouyinHot } from '@/api/news/douyin'
import getZhihuHot from '@/api/news/zhihu'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'
import { storeToRefs } from 'pinia'
import getLolAnnouncementNews from '@/api/news/lol'
import dayjs from 'dayjs'

const mainLayoutStore = useMainLayoutStore()

const { isShowNewsCard, scrollPosition } = storeToRefs(mainLayoutStore)

// 抽象新闻平台配置
const newsPlatforms = [
    {
        key: 'lol',
        tab: '英雄联盟公告',
        icon: 'icon-lol1',
        fetchMethod: getLolAnnouncementNews
    },
    {
        key: 'weibo',
        tab: '微博热搜',
        icon: 'icon-weibo1',
        fetchMethod: getWeiboHot
    },
    {
        key: 'bilibili',
        tab: 'bilibili热搜',
        icon: 'icon-bzhan',
        fetchMethod: getBilibiliHot
    },
    {
        key: 'douyin',
        tab: '抖音热点榜',
        icon: 'icon-douyin',
        fetchMethod: getDouyinHot
    },
    {
        key: 'zhihu',
        tab: '知乎热榜',
        icon: 'icon-zhihu',
        fetchMethod: getZhihuHot
    }
]

const scrollElement = ref<HTMLElement | null>(null)
const isScrollShow = ref<boolean>(true)

const backTop = () => {
    scrollElement.value?.scrollTo({ top: 0, behavior: 'smooth' })
}

// 动态生成 tabList
const tabList = newsPlatforms.map((platform) => ({
    key: platform.key,
    tab: platform.tab,
    icon: platform.icon
}))

const contentList = reactive<Record<string, any[]>>({})

const key = ref(newsPlatforms[0].key)
const loading = ref(false)

// 通用的新闻获取方法
const fetchNews = async (platformKey: string) => {
    const platform = newsPlatforms.find((p) => p.key === platformKey)
    if (!platform) return

    loading.value = true
    try {
        const ret = await platform.fetchMethod()
        contentList[platformKey] = ret.data
    } finally {
        loading.value = false
    }
}

const formatTime = (timestamp: number) => {
    return dayjs.unix(timestamp / 1000).format('YYYY-MM-DD')
}

const refreshNew = () => {
    fetchNews(key.value)
    backTop()
}

const onTabChange = (value: string, type: string) => {
    if (type === 'key') {
        key.value = value
    }

    if (!contentList[value] || contentList[value].length === 0) {
        fetchNews(key.value)
    }

    backTop()
}

watchEffect(() => {
    // 监听scrollPosition 不等于 0 时，news-card隐藏
    if (isShowNewsCard) {
        isScrollShow.value = scrollPosition.value === 0
    }
})

onMounted(() => {
    scrollElement.value = document.querySelector('.ant-card-body')

    // 初始化加载所有平台的新闻数据
    // newsPlatforms.forEach((platform) => fetchNews(platform.key))
    fetchNews(key.value)
})
</script>

<template>
    <div class="news-card" v-if="isShowNewsCard">
        <a-card
            v-show="isScrollShow"
            :tab-list="tabList"
            :active-tab-key="key"
            :loading="loading"
            :bodyStyle="{ height: '128px', overflowY: 'auto', position: 'relative' }"
            size="small"
            @tabChange="(key) => onTabChange(key, 'key')"
        >
            <template #tabBarExtraContent>
                <a-space warp>
                    <a-button type="text" size="small" title="刷新" @click="refreshNew"
                        ><ReloadOutlined
                    /></a-button>
                    <a-button type="text" size="small" title="回到顶部" @click="backTop"
                        ><VerticalAlignTopOutlined
                    /></a-button>
                </a-space>
            </template>
            <template #customTab="item">
                <span> <IconFont :type="item.icon" />{{ item.tab }}</span>
            </template>
            <a-list size="small" :key="key" :data-source="contentList[key]">
                <template #renderItem="{ item, index }">
                    <a-list-item>
                        <template #actions>
                            <span>{{ item.num }}</span
                            ><span v-if="item.timestamp">{{ formatTime(item.timestamp) }}</span>
                        </template>
                        <a-flex justify="center" class="item-content">
                            <span class="rank">{{ index + 1 }}</span>
                            <a-popover
                                :title="item.title"
                                v-if="key === 'zhihu'"
                                :overlayStyle="{ maxWidth: '60%' }"
                                :overlayInnerStyle="{ maxHeight: '300px', overflow: 'auto' }"
                            >
                                <template #content>
                                    {{ item.excerpt || '暂无摘要' }}
                                </template>
                                <a target="_blank" :href="item.url"> {{ item.title }}</a>
                            </a-popover>
                            <a target="_blank" v-else :href="item.url" :title="item.title">
                                {{ item.title }}</a
                            >
                            <div class="icon" :class="key" v-if="item.extra?.icon?.url">
                                <img
                                    :src="`/rest/proxy/proxy-image?url=${item.extra?.icon?.url}`"
                                />
                            </div>
                        </a-flex>
                    </a-list-item>
                </template>
            </a-list>
        </a-card>
    </div>
</template>

<style scoped lang="scss">
.news-card {
    position: absolute;
    width: var(--mainContentWidth);
    top: 28%;
    z-index: 4;
    left: 0;
    right: 0;
    margin: auto;
    opacity: var(--bgOpacity);

    .item-content {
        .news-popover {
            width: var(--mainContentWidth) !important;
        }

        .news-inner {
            max-height: 100px;
            overflow: auto;
        }

        &:deep(.anticon) {
            margin-right: 4px;
        }

        .anticon {
            margin-right: 4px;
        }

        .rank {
            display: inline-block;
            width: 20px;
            margin: 0 4px 0 -17px;
            text-align: center;
            color: #ff8200;
        }

        a {
            color: inherit;

            &:hover {
                color: #eb7350;
            }
        }

        .icon {
            margin-left: 4px;
            margin-top: -2px;
            display: inline-block;
            height: 24px;

            img {
                transition: transform 0.3s ease-in-out;
                height: 100%;
            }
        }

        .bilibili {
            transform: scale(0.6);
        }

        .zhihu {
            transform: scale(0.7);
        }
    }
}
</style>
