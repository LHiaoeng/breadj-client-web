<script setup lang="ts">
import { onMounted, reactive, ref, watchEffect } from 'vue'
import { ReloadOutlined, VerticalAlignTopOutlined, ArrowsAltOutlined } from '@ant-design/icons-vue'
import { getWeiboHot } from '@/api/news/weibo'
import { getBilibiliHot } from '@/api/news/bilibili'
import { getDouyinHot } from '@/api/news/douyin'
import getZhihuHot from '@/api/news/zhihu'
import { useMainLayoutStore } from '@/store/modules/MainLayoutStore'
import { storeToRefs } from 'pinia'
import getLolAnnouncementNews from '@/api/news/lol'
import { getMythicShop } from '@/api/lol/mythicShop'
import dayjs from 'dayjs'
import { useRouter } from 'vue-router'
import {
    getCategoryName,
    getMythicEssenceCost,
    getTimeUntilRefresh,
    getCategoryAnchorId
} from '@/utils/mythicShopUtils'

const mainLayoutStore = useMainLayoutStore()
const router = useRouter()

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
        key: 'lolMythicShop',
        tab: '英雄联盟神话商店',
        icon: 'icon-lol1',
        fetchMethod: getMythicShop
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

const goToMythicShop = (anchorId: string) => {
    // 确保anchorId是字符串类型，避免传递事件对象
    const anchor = typeof anchorId === 'string' ? anchorId : ''

    const routeData = router.resolve({
        name: 'LolMythicShop',
        hash: anchor ? `#${anchor}` : undefined
    })
    window.open(routeData.href, '_blank')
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

// 通用的新闻获取方法
const fetchNews = async (platformKey: string) => {
    const platform = newsPlatforms.find((p) => p.key === platformKey)
    if (!platform) return

    loading.value = true
    try {
        const ret = await platform.fetchMethod()

        if (platformKey === 'lol') {
            ret.data = ret.data.map((tempOne) => {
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
        }

        // 处理神话商店数据
        if (platformKey === 'lolMythicShop') {
            // 格式化商店数据以便在列表中展示
            const formattedData = []
            // 按分组组织数据
            const groupedData: Record<string, any[]> = {}
            // 遍历所有商品数据
            ret.data.body.data.forEach((product: any) => {
                const groupName = getCategoryName(product.name)
                const anchorId = getCategoryAnchorId(product.name)
                // 初始化分组
                if (!groupedData[groupName]) {
                    groupedData[groupName] = []
                }
                // 添加分组内的商品
                product.catalogEntries.forEach((entry: any) => {
                    const purchaseUnit = entry.purchaseUnits[0]
                    const price = getMythicEssenceCost(purchaseUnit)
                    const timeUntilRefresh = getTimeUntilRefresh(entry.endTime)
                    groupedData[groupName].push({
                        type: 'item',
                        title: purchaseUnit.fulfillment.name,
                        price,
                        endTime: entry.endTime,
                        timeUntilRefresh,
                        groupName,
                        anchorId,
                        url: 'https://lol.qq.com/'
                    })
                })
            })
            // 定义分组显示顺序，每日轮换放在最上面
            const groupOrder = ['每日轮换', '每周轮换', '每双周轮换', '精选商品']
            // 按照指定顺序添加分组数据
            groupOrder.forEach((groupName) => {
                if (groupedData[groupName]) {
                    groupedData[groupName].forEach((item) => {
                        formattedData.push(item)
                    })
                }
            })
            // 添加剩余的分组（如果有的话）
            Object.keys(groupedData).forEach((groupName) => {
                if (!groupOrder.includes(groupName)) {
                    groupedData[groupName].forEach((item) => {
                        formattedData.push(item)
                    })
                }
            })
            contentList[platformKey] = formattedData
        } else {
            contentList[platformKey] = ret.data
        }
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

    // 对所有标签页都检查数据，如果不存在或为空则获取数据
    if (!contentList[value] || contentList[value].length === 0) {
        fetchNews(value)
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
                    <a-button
                        type="text"
                        v-if="key === 'lolMythicShop'"
                        size="small"
                        title="打开神话商店页面"
                        @click="goToMythicShop('')"
                        ><ArrowsAltOutlined
                    /></a-button>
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
                    <a-list-item v-if="key === 'lolMythicShop' && item.type === 'item'">
                        <template #actions>
                            <span :title="item.price + '神话精粹'">
                                <div class="icon">
                                    <img
                                        class="lolMythicEssence"
                                        src="https://communitydragon.buguoguo.cn/pbe/plugins/rcp-fe-lol-static-assets/global/default/images/currency/icons/mythic.svg"
                                        :alt="item.price + '神话精粹'"
                                    />
                                </div>
                                {{ item.price }}
                            </span>
                            <span>剩余 {{ item.timeUntilRefresh }}</span>
                        </template>
                        <a-flex justify="center" class="item-content">
                            <span class="rank">{{ index + 1 }}</span>
                            <a-tag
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
                            <a
                                target="_blank"
                                @click="goToMythicShop(item.anchorId)"
                                :title="item.title"
                            >
                                {{ item.title }}
                            </a>
                        </a-flex>
                    </a-list-item>
                    <a-list-item v-else>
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
                                <span v-if="key === 'lol'">
                                    <a-tag color="orange" v-if="item.tag === '视频'">视频</a-tag>
                                    <a-tag color="green" v-else-if="item.tag === '新闻'"
                                        >新闻</a-tag
                                    >
                                    <a-tag color="blue" v-else>{{ item.tag }}</a-tag>
                                </span>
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

    .ant-list-item-action {
        .icon {
            display: inline-block;

            img {
                transition: transform 0.3s ease-in-out;
                height: 100%;
            }

            .lolMythicEssence {
                margin-top: -6px;
                transform: scale(0.9);
            }
        }
    }
}
</style>
