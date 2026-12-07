<script setup lang="ts">
import { computed, h, onMounted, reactive, ref } from 'vue'
import { Empty, useBreakpoint } from 'antdv-next'
import type { ListyRef } from 'antdv-next'
import { ArrowsAltOutlined, ReloadOutlined, VerticalAlignTopOutlined } from '@antdv-next/icons'
import IconFont from '@/components/common/IconFont'
import getWeiboHot from '@/api/news/weibo'
import { getBilibiliHot } from '@/api/news/bilibili'
import { getDouyinHot } from '@/api/news/douyin'
import getZhihuHot from '@/api/news/zhihu'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'
import { storeToRefs } from 'pinia'
import getLolAnnouncementNews from '@/api/news/lol'
import { getMythicShopV2 } from '@/api/lol/mythicShop'
import dayjs from 'dayjs'
import { useRouter } from 'vue-router'
import {
    formatMythicShopDataForNewsCard,
    goToMythicShop,
    getItemTagConfig
} from '@/views/lol/mythicShop/helpers'
import getHupuLolNews from '@/api/news/hupu'

const mainLayoutStore = useMainLayoutStore()
const router = useRouter()

const { isShowNewsCard } = storeToRefs(mainLayoutStore)

// 抽象新闻平台配置
const newsPlatforms = [
    {
        key: 'lol',
        tab: 'LOL公告',
        icon: 'icon-lol1',
        fetchMethod: getLolAnnouncementNews
    },
    {
        key: 'lolMythicShop',
        tab: 'LOL神话商店',
        icon: 'icon-lol1',
        fetchMethod: getMythicShopV2
    },
    {
        key: 'hupuLolNews',
        tab: '虎扑LOL热榜',
        icon: 'icon-lol1',
        fetchMethod: getHupuLolNews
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

const screens = useBreakpoint()
const isMobile = computed(() => !screens.value.md)
const listHeight = computed(() => (isMobile.value ? 124 : 136))
const listyStyles = computed(() => ({
    item: {
        paddingBlock: '6px',
        paddingInline: isMobile.value ? '10px' : '14px'
    }
}))

const listyRef = ref<ListyRef | null>(null)

const backTop = () => {
    listyRef.value?.scrollTo({ top: 0 })
}

// 动态生成 tabList
const tabList = newsPlatforms.map((platform) => ({
    key: platform.key,
    label: platform.tab,
    icon: h(IconFont, { type: platform.icon })
}))

const contentList = reactive<Record<string, any[]>>({})

const key = ref(newsPlatforms[0].key)
const loading = ref(false)
let requestSeq = 0
const simpleEmptyImage = Empty.PRESENTED_IMAGE_SIMPLE

const currentItems = computed(() => {
    const rawList = contentList[key.value] || []
    const list =
        key.value === 'lolMythicShop' ? rawList.filter((entry) => entry.type === 'item') : rawList
    return list.map((item, idx) => ({
        ...item,
        _rank: idx + 1
    }))
})

const getRowKey = (item: any, index: number) => item.anchorId || item.id || item.url || index

const getRankClass = (rank: number) => {
    if (rank === 1) return 'rank-top-1'
    if (rank === 2) return 'rank-top-2'
    if (rank === 3) return 'rank-top-3'
    return ''
}

/**
 * 新闻类型数据存放
 * 有5种样式,
 * 1 news 默认, 分配给新闻/娱乐/纯其他
 * 2 inform 公告 分配给官方及下列
 * 3 event 赛事 分配给赛事及下列
 * 4 amusement 娱乐 ->分配给视频及下列
 * 5 tutorial 教学 ->分配给教学及下列
 * 若资讯里出现视频标签,也就是去往视频中心的,就默认使用video.
 * */
const lolTagIdsTagsKey = {
    ndefault: { n_tag: '默认', n_class: 'news', c_tag: '新闻' },
    video: { n_tag: '带视频id', n_class: 'amusement', c_tag: '视频' },
    1253: { n_tag: '视频', n_class: 'amusement', c_tag: '视频' },
    1254: { n_tag: '视频-娱乐', n_class: 'amusement', c_tag: '视频' },
    1255: { n_tag: '视频-娱乐-主播视频', n_class: 'amusement', c_tag: '视频' },
    1256: { n_tag: '视频-娱乐-精彩操作', n_class: 'amusement', c_tag: '视频' },
    1257: { n_tag: '视频-娱乐-欢乐搞笑', n_class: 'amusement', c_tag: '视频' },
    1258: { n_tag: '视频-娱乐-同人动画', n_class: 'amusement', c_tag: '视频' },
    1259: { n_tag: '视频-娱乐-其他', n_class: 'amusement', c_tag: '视频' },
    1260: { n_tag: '视频-赛事', n_class: 'amusement', c_tag: '视频' },
    1261: { n_tag: '视频-赛事-比赛集锦', n_class: 'amusement', c_tag: '视频' },
    1262: { n_tag: '视频-赛事-人物采访', n_class: 'amusement', c_tag: '视频' },
    1263: { n_tag: '视频-赛事-分析评论', n_class: 'amusement', c_tag: '视频' },
    1264: { n_tag: '视频-赛事-其他', n_class: 'amusement', c_tag: '视频' },
    1496: { n_tag: '视频-赛事-全场回顾', n_class: 'amusement', c_tag: '视频' },
    1265: { n_tag: '视频-教学', n_class: 'amusement', c_tag: '视频' },
    1266: { n_tag: '视频-教学-外服抢先看', n_class: 'amusement', c_tag: '视频' },
    1267: { n_tag: '视频-教学-玩法教学', n_class: 'amusement', c_tag: '视频' },
    1268: { n_tag: '视频-教学-版本解读', n_class: 'amusement', c_tag: '视频' },
    1269: { n_tag: '视频-教学-其他', n_class: 'amusement', c_tag: '视频' },
    1270: { n_tag: '视频-官方', n_class: 'amusement', c_tag: '视频' },
    1271: { n_tag: '视频-官方-CG动画', n_class: 'amusement', c_tag: '视频' },
    1272: { n_tag: '视频-官方-音乐作品', n_class: 'amusement', c_tag: '视频' },
    1273: { n_tag: '视频-官方-英雄', n_class: 'amusement', c_tag: '视频' },
    1274: { n_tag: '视频-官方-皮肤', n_class: 'amusement', c_tag: '视频' },
    1275: { n_tag: '视频-官方-开发者基地', n_class: 'amusement', c_tag: '视频' },
    1276: { n_tag: '视频-官方-其他', n_class: 'amusement', c_tag: '视频' },
    1278: { n_tag: '娱乐趣闻', n_class: 'news', c_tag: '娱乐' },
    1279: { n_tag: '娱乐与趣闻', n_class: 'news', c_tag: '娱乐' },
    1280: { n_tag: '赛事', n_class: 'event', c_tag: '赛事' },
    1281: { n_tag: '赛事-国内赛事', n_class: 'event', c_tag: '赛事' },
    1282: { n_tag: '赛事-其他赛区', n_class: 'event', c_tag: '赛事' },
    1283: { n_tag: '赛事-国际赛事', n_class: 'event', c_tag: '赛事' },
    1284: { n_tag: '赛事-其他', n_class: 'event', c_tag: '赛事' },
    1285: { n_tag: '教学', n_class: 'tutorial', c_tag: '教学' },
    1286: { n_tag: '教学-英雄教学', n_class: 'tutorial', c_tag: '教学' },
    1287: { n_tag: '教学-综合攻略', n_class: 'tutorial', c_tag: '教学' },
    1288: { n_tag: '教学-版本解读', n_class: 'tutorial', c_tag: '教学' },
    1289: { n_tag: '教学-外服快讯', n_class: 'tutorial', c_tag: '教学' },
    1290: { n_tag: '教学-其他', n_class: 'tutorial', c_tag: '教学' },
    1291: { n_tag: '官方', n_class: 'inform', c_tag: '官方' },
    1292: { n_tag: '官方-公告', n_class: 'inform', c_tag: '公告' },
    1293: { n_tag: '官方-新闻', n_class: 'inform', c_tag: '新闻' },
    1294: { n_tag: '官方-其他', n_class: 'inform', c_tag: '其他' },
    1334: { n_tag: '官方-版本', n_class: 'inform', c_tag: '版本' },
    1569: { n_tag: '官方-论坛', n_class: 'inform', c_tag: '论坛' },
    1295: { n_tag: '其他', n_class: 'news', c_tag: '其他' },
    1934: { n_tag: '掌盟', n_class: 'news', c_tag: '新闻' },
    1938: { n_tag: '掌盟-图文', n_class: 'news', c_tag: '新闻' },
    1940: { n_tag: '掌盟-教学', n_class: 'tutorial', c_tag: '教学' },
    1939: { n_tag: '掌盟-视频', n_class: 'amusement', c_tag: '视频' },
    1941: { n_tag: '掌盟-教学', n_class: 'amusement', c_tag: '视频' },
    1942: { n_tag: '掌盟-娱乐', n_class: 'amusement', c_tag: '视频' }
}

const getItemTags = (categoryType: string, isChromas?: string) => {
    return getItemTagConfig(categoryType, isChromas)
}

// 通用的新闻获取方法
const fetchNews = async (platformKey: string) => {
    const platform = newsPlatforms.find((p) => p.key === platformKey)
    if (!platform) return

    requestSeq += 1
    const currentSeq = requestSeq
    if (key.value === platformKey) {
        loading.value = true
    }
    try {
        const ret = await platform.fetchMethod()
        if (currentSeq !== requestSeq) return

        let nextItems: any[] = []
        if (platformKey === 'lol' && Array.isArray(ret.data)) {
            nextItems = ret.data.map((tempOne) => {
                // 计算tag样式,遍历查找sTagIds数组里的id
                let backKey = lolTagIdsTagsKey.ndefault

                if (tempOne.vid) {
                    backKey = lolTagIdsTagsKey.video
                } else if (tempOne.tagIds) {
                    const sTagIdsArray = tempOne.tagIds.split(',')
                    // 从后往前查找匹配的tag key
                    for (let i2 = sTagIdsArray.length - 1; i2 >= 0; i2 -= 1) {
                        const temp = lolTagIdsTagsKey[sTagIdsArray[i2]]
                        if (temp) {
                            backKey = temp
                            break
                        }
                    }
                }

                // 创建新对象而不是修改原对象属性
                const newItem = {
                    ...tempOne,
                    tag: backKey.c_tag
                }

                // 如果是视频类型，更新URL为视频页面URL
                if (backKey.c_tag === '视频') {
                    const videoPageUrl = `//lol.qq.com/v/v2/detail.shtml?docid=${tempOne.id}`
                    newItem.url = videoPageUrl
                    newItem.mobileUrl = videoPageUrl
                }

                return newItem
            })
        } else if (platformKey === 'lolMythicShop') {
            nextItems = formatMythicShopDataForNewsCard(ret.data as any)
        } else {
            nextItems = Array.isArray(ret.data) ? ret.data : []
        }

        if (currentSeq === requestSeq) {
            contentList[platformKey] = nextItems
        }
    } finally {
        if (currentSeq === requestSeq) {
            loading.value = false
        }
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

    // 对所有标签页都检查数据，如果不存在或为空则获取数据
    if (!contentList[value] || contentList[value].length === 0) {
        fetchNews(value)
    }

    backTop()
}

onMounted(() => {
    fetchNews(key.value)
})
</script>

<template>
    <div v-if="isShowNewsCard" class="news-card">
        <a-card
            variant="borderless"
            class="news-card-inner"
            :tab-list="tabList"
            :active-tab-key="key"
            :loading="loading"
            :styles="{ body: { padding: 0, position: 'relative' } }"
            size="small"
            @tabChange="(tabKey) => onTabChange(tabKey, 'key')"
        >
            <template #tabBarExtraContent>
                <a-space :size="2" class="news-card-actions">
                    <a-button
                        v-if="key === 'lolMythicShop'"
                        type="text"
                        size="small"
                        title="打开神话商店页面"
                        aria-label="打开神话商店页面"
                        @click="goToMythicShop('', router)"
                    >
                        <ArrowsAltOutlined />
                    </a-button>
                    <a-button
                        type="text"
                        size="small"
                        title="刷新"
                        aria-label="刷新"
                        @click="refreshNew"
                    >
                        <ReloadOutlined />
                    </a-button>
                    <a-button
                        type="text"
                        size="small"
                        title="回到顶部"
                        aria-label="回到顶部"
                        @click="backTop"
                    >
                        <VerticalAlignTopOutlined />
                    </a-button>
                </a-space>
            </template>

            <a-empty
                v-if="!loading && currentItems.length === 0"
                :image="simpleEmptyImage"
                description="暂无资讯数据"
                class="news-empty"
            />
            <a-listy
                v-else
                ref="listyRef"
                :key="key"
                :items="currentItems"
                :row-key="getRowKey"
                :height="listHeight"
                :styles="listyStyles"
            >
                <template #itemRender="item">
                    <a-flex
                        v-if="key === 'lolMythicShop'"
                        align="center"
                        justify="space-between"
                        gap="small"
                        class="news-row"
                    >
                        <a-flex align="center" class="item-content">
                            <span class="rank" :class="getRankClass(item._rank)">{{
                                item._rank
                            }}</span>
                            <a-tag
                                class="news-tag"
                                :color="
                                    item.groupName === '每日轮换'
                                        ? 'orange'
                                        : item.groupName === '每周轮换'
                                        ? 'green'
                                        : item.groupName === '每双周轮换'
                                        ? 'purple'
                                        : 'blue'
                                "
                            >
                                {{ item.groupName }}
                            </a-tag>
                            <a-tag
                                v-for="(tag, tagIndex) in getItemTags(
                                    item.categoryType,
                                    item.isChromas
                                )"
                                :key="tagIndex"
                                class="news-tag"
                                :color="tag.color"
                            >
                                {{ tag.text }}
                            </a-tag>
                            <a
                                href="javascript:void(0)"
                                class="news-title-link"
                                :title="item.title"
                                @click.prevent="goToMythicShop(item.anchorId, router)"
                            >
                                {{ item.title }}
                            </a>
                        </a-flex>
                        <a-space :size="10" class="news-item-actions">
                            <span class="meta-item mythic-price" :title="`${item.price}神话精粹`">
                                <span class="icon">
                                    <img
                                        class="lolMythicEssence"
                                        src="https://oss.breadj.com/lol/currency/icons/mythic.svg"
                                        :alt="`${item.price}神话精粹`"
                                    />
                                </span>
                                <span>{{ item.price }}</span>
                            </span>
                            <span class="meta-item">剩余 {{ item.timeUntilRefresh }}</span>
                        </a-space>
                    </a-flex>
                    <a-flex
                        v-else
                        align="center"
                        justify="space-between"
                        gap="small"
                        class="news-row"
                    >
                        <a-flex align="center" class="item-content">
                            <span class="rank" :class="getRankClass(item._rank)">{{
                                item._rank
                            }}</span>
                            <a-tag
                                v-if="key === 'lol' && item.tag"
                                class="news-tag"
                                :color="
                                    item.tag === '视频'
                                        ? 'orange'
                                        : item.tag === '新闻'
                                        ? 'green'
                                        : 'blue'
                                "
                            >
                                {{ item.tag }}
                            </a-tag>
                            <a-popover
                                v-if="key === 'zhihu'"
                                :title="item.title"
                                :styles="{
                                    root: { maxWidth: 'min(520px, calc(100vw - 24px))' },
                                    container: { maxHeight: '300px', overflow: 'auto' }
                                }"
                            >
                                <template #content>
                                    {{ item.excerpt || '暂无摘要' }}
                                </template>
                                <a
                                    class="news-title-link"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    :href="item.url"
                                    :title="item.title"
                                >
                                    {{ item.title }}
                                </a>
                            </a-popover>
                            <a
                                v-else
                                class="news-title-link"
                                target="_blank"
                                rel="noopener noreferrer"
                                :href="item.url"
                                :title="item.title"
                            >
                                {{ item.title }}
                            </a>
                            <span v-if="item.extra?.icon?.url" class="hot-badge-icon" :class="key">
                                <img
                                    :src="`/rest/proxy/proxy-image?url=${item.extra?.icon?.url}`"
                                    alt=""
                                />
                            </span>
                        </a-flex>
                        <a-space
                            v-if="item.replies || item.num || item.timestamp"
                            :size="8"
                            class="news-item-actions"
                        >
                            <span v-if="item.replies || item.num" class="meta-item">
                                {{ item.replies ? `${item.replies} / ` : '' }}{{ item.num }}
                            </span>
                            <span v-if="item.timestamp" class="meta-item">
                                {{ formatTime(item.timestamp) }}
                            </span>
                        </a-space>
                    </a-flex>
                </template>
            </a-listy>
        </a-card>
    </div>
</template>

<style scoped lang="scss">
.news-card {
    .news-card-inner {
        background: var(--colorBgContainer);
        border: 1px solid var(--colorBorderSecondary);
        border-radius: calc(var(--borderRadiusLG, 8) * 1px);
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
        backdrop-filter: blur(12px) saturate(140%);

        :deep(.ant-card-head) {
            min-height: 42px;
            padding-inline: 14px;
            border-bottom-color: var(--colorBorderSecondary);
        }

        :deep(.ant-card-head-tabs) {
            margin-bottom: -1px;

            > .ant-tabs-nav {
                margin-bottom: 0;

                &::before {
                    display: none;
                }
            }
        }

        :deep(.ant-tabs-tab) {
            padding-block: 10px;
            font-size: 13px;
        }
    }

    .news-card-actions {
        flex-shrink: 0;
    }

    .news-empty {
        margin-block: 24px;
    }

    .news-row {
        min-width: 0;
    }

    .item-content {
        flex: 1;
        gap: 6px;
        min-width: 0;

        .rank {
            display: inline-flex;
            flex-shrink: 0;
            align-items: center;
            justify-content: center;
            width: 20px;
            height: 20px;
            color: var(--colorTextSecondary);
            font-weight: 600;
            font-size: 12px;
            font-variant-numeric: tabular-nums;
            border-radius: 5px;

            &.rank-top-1 {
                color: #ff4d4f;
                background: rgba(255, 77, 79, 0.12);
            }

            &.rank-top-2 {
                color: #fa8c16;
                background: rgba(250, 140, 22, 0.14);
            }

            &.rank-top-3 {
                color: #d48806;
                background: rgba(250, 173, 20, 0.16);
            }
        }

        .news-tag {
            flex-shrink: 0;
            margin-inline-end: 0;
            padding-inline: 6px;
            font-size: 11px;
            line-height: 18px;
        }

        .news-title-link {
            flex: 0 1 auto;
            min-width: 0;
            overflow: hidden;
            color: var(--colorText);
            font-size: 13px;
            line-height: 1.45;
            white-space: nowrap;
            text-overflow: ellipsis;
            cursor: pointer;
            transition: color 0.18s ease;

            &:hover {
                color: var(--primaryColor);
            }
        }

        .hot-badge-icon {
            display: inline-flex;
            flex-shrink: 0;
            align-items: center;
            height: 16px;

            img {
                display: block;
                width: auto;
                height: 100%;
                object-fit: contain;
            }
        }
    }

    .news-item-actions {
        flex-shrink: 0;
        color: var(--colorTextSecondary);
        font-size: 12px;
        font-variant-numeric: tabular-nums;
        white-space: nowrap;

        .meta-item {
            display: inline-flex;
            gap: 4px;
            align-items: center;
        }

        .mythic-price {
            color: var(--colorText);
            font-weight: 500;
        }

        .icon {
            display: inline-flex;
            align-items: center;
            height: 15px;

            img {
                display: block;
                height: 100%;
            }
        }
    }
}

@media (max-width: 767px) {
    .news-card {
        .news-card-inner {
            :deep(.ant-card-head) {
                min-height: 38px;
                padding-inline: 10px;
            }

            :deep(.ant-tabs-tab) {
                padding-block: 8px;
                font-size: 12px;
            }
        }

        .news-row {
            flex-wrap: wrap;
            gap: 2px 8px;
        }

        .item-content {
            flex: 1 1 100%;
            max-width: 100%;

            .rank {
                width: 18px;
                height: 18px;
                font-size: 11px;
            }

            .news-title-link {
                font-size: 13px;
            }
        }

        .news-item-actions {
            margin-inline-start: auto;
            padding-left: 24px;
            font-size: 11px;
        }
    }
}
</style>
