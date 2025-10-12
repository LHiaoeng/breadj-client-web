<script setup lang="ts">
import { computed, h, nextTick, onMounted, onUnmounted, ref } from 'vue'
import {
    getMythicShopV2,
    getTencentChromasInfo,
    queryMythicShopByInstanceId
} from '@/api/lol/mythicShop'
import type { AnchorProps } from 'ant-design-vue'
import { message } from 'ant-design-vue'
import {
    BarChartOutlined,
    ExclamationCircleOutlined,
    EyeOutlined,
    InfoCircleOutlined,
    MoreOutlined,
    QuestionCircleOutlined,
    RedoOutlined
} from '@ant-design/icons-vue'
import {
    CATEGORY_TYPE_SORT_ORDER,
    formatDate,
    getCategoryAnchorId,
    getCategoryName,
    getCategoryTypeName,
    getGroupEndTime,
    getItemTagConfig,
    getTimeUntilRefresh,
    isGroupTimeConsistent,
    Item,
    MYTHIC_SHOP_GROUP_ORDER,
    MYTHIC_SHOP_GROUPS,
    sortItems,
    useMythicShopData
} from '@/utils/mythicShopUtils'
import { isMobile as isMobileDevice } from '@/utils/util'
import { projectSlogan, projectTitle } from '@/config'
import LogoSvg from '@/components/common/LogoSvg.vue'
import ChromaColorCircle from '@/components/common/ChromaColorCircle.vue'
import useMythicShopStore from '@/store/modules/MythicShopStore'
import dayjs from 'dayjs'
import { getPbeChampionInfo, getWallpaperByInstanceId } from '@/api/lol/baseInfo'
import { ApiResponse } from '@/utils/request'
import { PbeChampion } from '@/types/lol/pbe_champion.d'
import { ChromasVO } from '@/types/lol/chromas_vo.d'
import type { Wallpaper } from '@/store/modules/BackgroundStore'
import ItemInfoPopover from './ItemInfoPopover.vue'

// 每行商品数量配置 - 可手动修改这个值来改变每行显示的商品数量
const itemsPerRow = ref<number>(4)

const loading = ref(false)
const updateTime = ref<string>('')
const isMobile = ref(isMobileDevice)
// 检测是否为平板设备
const isTablet = ref(
    /iPad|Android.*Silk/i.test(navigator.userAgent) ||
        (navigator.userAgent.includes('Mac') && 'ontouchend' in document)
)
// 检测屏幕方向，true为竖屏，false为横屏
const isPortrait = ref(window.matchMedia('(orientation: portrait)').matches)
const mythicShopStore = useMythicShopStore()
// 使用 store 中的排序状态
const isSortingEnabled = computed({
    get: () => mythicShopStore.isSortingEnabled,
    set: (value) => mythicShopStore.setIsSortingEnabled(value)
})

// 新增：筛选相关的响应式变量
const selectedCategoryTypes = ref<string[]>([])

// 定时器引用
const refreshTimer = ref<number | null>(null)
const timeUpdateTimer = ref<number | null>(null)
const forceTimeUpdate = ref(false)

// 产品图片引用
const productImages = ref<Record<string, HTMLImageElement>>({})

// 使用统一的数据处理hook
const { shopData, groupedProducts, processShopData } = useMythicShopData()

// 新增：腾讯炫彩皮肤信息存储
const tencentChromasInfo = ref<Record<string, ChromasVO>>({})
const tencentChromasLoading = ref<Record<string, boolean>>({})

// 新增：壁纸信息存储
const wallpaperInfo = ref<Record<string, Wallpaper[] | null>>({})
const wallpaperLoading = ref<Record<string, boolean>>({})

// 新增：从接口数据中提取的所有categoryType类型
const availableCategoryTypes = computed<string[]>(() => {
    const categoryTypes = new Set<string>()

    if (groupedProducts.value) {
        Object.values(groupedProducts.value).forEach((items) => {
            items.forEach((item) => {
                categoryTypes.add(item.categoryType)
                // 如果是炫彩皮肤，额外添加"炫彩"类型
                if (item.isChromas === '1') {
                    categoryTypes.add('CHROMAS')
                }
            })
        })
    }

    // 转换为数组并按CATEGORY_TYPE_SORT_ORDER排序，炫彩放在皮肤后面
    const result = Array.from(categoryTypes)

    // 创建一个映射，用于自定义排序
    const sortOrderMap: Record<string, number> = {}
    CATEGORY_TYPE_SORT_ORDER.forEach((type, index) => {
        sortOrderMap[type] = index
    })

    // 炫彩应该紧跟在皮肤后面
    if (sortOrderMap.CHAMPION_SKIN !== undefined) {
        sortOrderMap.CHROMAS = sortOrderMap.CHAMPION_SKIN + 0.5
    } else {
        // 如果皮肤类型不在预设排序中，将炫彩放在最后
        sortOrderMap.CHROMAS = CATEGORY_TYPE_SORT_ORDER.length
    }

    result.sort((a, b) => {
        const aOrder = sortOrderMap[a] !== undefined ? sortOrderMap[a] : result.length
        const bOrder = sortOrderMap[b] !== undefined ? sortOrderMap[b] : result.length
        return aOrder - bOrder
    })

    return result
})

// 锚点相关
const targetOffset = ref<number | undefined>(20)
const scrollContainer = ref<HTMLElement | null>(null)

const imgVisible = ref<boolean>(false)
const previewImgUrl = ref<string>('')
const setImgVisible = (value: boolean, url?: string, item?: Item): void => {
    imgVisible.value = value

    if (item && item.wallpaperList && item.wallpaperList.length > 0) {
        const wallpaperUrl = item.wallpaperList.filter((wallpaper) => wallpaper.type === 1)[0].url

        if (wallpaperUrl) {
            previewImgUrl.value = wallpaperUrl
            return
        }
    }

    if (url !== undefined) {
        previewImgUrl.value = url
    }
}

// 新增：跳转到Bilibili搜索
const goToBilibiliUpSearch = (item: Item, groupName?: string) => {
    let searchItemName = item.shopItemName

    // 如果是每周轮换的炫彩商品，使用特殊关键词
    if (
        groupName &&
        groupName === MYTHIC_SHOP_GROUPS.WEEKLY_ROTATION.key &&
        item.isChromas === '1'
    ) {
        searchItemName = '代币炫彩'
    } else if (searchItemName) {
        searchItemName = searchItemName.replace('带边框和图标', '')
    }

    const searchUrl = `https://space.bilibili.com/9385598/search?keyword=${encodeURIComponent(
        searchItemName
    )}`
    window.open(searchUrl, '_blank')
}

// 新增：更多操作下拉菜单选项
const moreActions = [
    {
        key: 'bilibiliUp',
        label: (itemName: string) => `在B站UP主【@白礼白里白】空间搜索"${itemName}"相关内容`,
        icon: 'icon-bzhan',
        action: (item: Item, groupName?: string) => goToBilibiliUpSearch(item, groupName),
        condition: () => true // 默认总是显示
    },
    {
        key: 'bilibili',
        label: (itemName: string) => `在B站搜索"${itemName}"相关内容`,
        icon: 'icon-bzhan',
        action: (item: Item) => {
            const searchUrl = `https://search.bilibili.com/all?keyword=${encodeURIComponent(
                item.shopItemName
            )}`
            window.open(searchUrl, '_blank')
        },
        condition: () => true // 默认总是显示
    },
    {
        key: 'Khada_CN',
        label: (itemName: string) => `在【布锅锅 x 卡达】查看"${itemName}"的3D模型`,
        icon: 'icon-Khada',
        action: (item: Item) => {
            let searchUrl
            if (item.isChromas === '1') {
                searchUrl = `https://3d.buguoguo.cn/model-viewer?id=${item.cuSkinInfo.source}&chroma=${item.itemId}`
            } else {
                searchUrl = `https://3d.buguoguo.cn/model-viewer?id=${item.itemId}`
            }
            window.open(searchUrl, '_blank')
        },
        condition: (item: Item) => {
            return item.categoryType === 'CHAMPION_SKIN'
        }
    },
    {
        key: 'Khada',
        label: (itemName: string) => `在卡达查看"${itemName}"的3D模型`,
        icon: 'icon-Khada',
        action: (item: Item) => {
            // https://modelviewer.lol/model-viewer?id=84092&lang=zh-CN&chroma=84098
            let searchUrl
            if (item.isChromas === '1') {
                searchUrl = `https://modelviewer.lol/model-viewer?id=${item.cuSkinInfo.source}&chroma=${item.itemId}`
            } else {
                searchUrl = `https://modelviewer.lol/model-viewer?id=${item.itemId}`
            }
            window.open(searchUrl, '_blank')
        },
        condition: (item: Item) => {
            return item.categoryType === 'CHAMPION_SKIN'
        }
    }
]

// 新增：根据条件过滤显示的菜单项
const getFilteredActions = (item: Item, groupName?: string) => {
    return moreActions.filter((action) => {
        if (action.condition) {
            return action.condition(item, groupName)
        }
        return true
    })
}

// 新增：处理更多操作
const handleMoreAction = (actionKey: string, item: Item, groupName?: string) => {
    const action = moreActions.find((a) => a.key === actionKey)
    if (action && action.action) {
        action.action(item, groupName)
    }
}

// 新增：处理筛选后的商品
const filteredGroupedProducts = computed<Record<string, Item[]>>(() => {
    const filteredGroups: Record<string, Item[]> = {}

    Object.keys(groupedProducts.value).forEach((groupName) => {
        // 筛选符合所选分类的商品
        const filteredItems = groupedProducts.value[groupName].filter((item) => {
            // 如果是炫彩皮肤，只在选择了炫彩选项时显示
            if (item.isChromas === '1') {
                return selectedCategoryTypes.value.includes('CHROMAS')
            }

            // 对于非炫彩皮肤，检查是否选择了该categoryType
            if (selectedCategoryTypes.value.includes(item.categoryType)) {
                return true
            }

            return false
        })

        // 只有当筛选后还有商品时才添加该分组
        if (filteredItems.length > 0) {
            filteredGroups[groupName] = filteredItems
        }
    })

    return filteredGroups
})

// 新增：排序后的商品分组
const sortedGroupedProducts = computed<Record<string, Item[]>>(() => {
    if (!isSortingEnabled.value) {
        return filteredGroupedProducts.value
    }

    const sortedGroups: Record<string, Item[]> = {}
    // 修复 ESLint 错误：使用 Object.keys() 替代 for...in
    Object.keys(filteredGroupedProducts.value).forEach((groupName) => {
        sortedGroups[groupName] = sortItems(filteredGroupedProducts.value[groupName])
    })
    return sortedGroups
})

// 新增：排序后的商品分组（按统一顺序排列）
const orderedGroupedProducts = computed<Record<string, Item[]>>(() => {
    const orderedGroups: Record<string, Item[]> = {}

    // 按照配置的顺序添加分组
    MYTHIC_SHOP_GROUP_ORDER.forEach((groupKey) => {
        const groupName = getCategoryName(groupKey)
        if (sortedGroupedProducts.value[groupName]) {
            orderedGroups[groupName] = sortedGroupedProducts.value[groupName]
        }
    })

    // 添加剩余的分组
    Object.keys(sortedGroupedProducts.value).forEach((groupName) => {
        const isAlreadyAdded = MYTHIC_SHOP_GROUP_ORDER.some(
            (groupKey) => getCategoryName(groupKey) === groupName
        )

        if (!isAlreadyAdded) {
            orderedGroups[groupName] = sortedGroupedProducts.value[groupName]
        }
    })

    return orderedGroups
})

// 获取排序规则说明文本（使用预设排序）
const sortRuleDescription = computed<string[]>(() => {
    const typeNames = CATEGORY_TYPE_SORT_ORDER.map((type) => getCategoryTypeName(type)).join('→')
    return [
        `1. 按商品类型排序（${typeNames}）`,
        '2. 按截止时间升序排序（临近过期在前）',
        '3. 按价格降序排序（高价在前）'
    ]
})

// 锚点数据
const anchorItems = computed<AnchorProps['items']>(() => {
    if (!filteredGroupedProducts.value) return []

    // 按照配置的顺序返回锚点项
    const orderedItems = MYTHIC_SHOP_GROUP_ORDER.map((groupKey) => {
        // 检查该组是否存在于groupedProducts中
        const groupName = getCategoryName(groupKey)
        const anchorId = getCategoryAnchorId(groupKey)

        if (filteredGroupedProducts.value[groupKey]) {
            return {
                key: anchorId,
                href: `#${anchorId}`,
                title: groupName
            }
        }

        return null
    }).filter((item) => item !== null) as AnchorProps['items']

    // 添加不在预设顺序中的其他组
    const remainingItems = Object.keys(filteredGroupedProducts.value)
        .filter((groupKey) => {
            // 检查该组是否已经在orderedItems中
            return !MYTHIC_SHOP_GROUP_ORDER.some((key) => key === groupKey)
        })
        .map((groupKey) => ({
            key: groupKey,
            href: `#${getCategoryAnchorId(groupKey)}`,
            title: getCategoryName(groupKey)
        }))

    return [...orderedItems, ...remainingItems]
})

// 滚动到指定锚点
const scrollToAnchor = (hash: string) => {
    const targetElement = document.querySelector(hash)
    if (targetElement && scrollContainer.value) {
        const containerRect = scrollContainer.value.getBoundingClientRect()
        const targetRect = targetElement.getBoundingClientRect()
        const { scrollTop } = scrollContainer.value
        const offsetTop = targetRect.top - containerRect.top + scrollTop

        scrollContainer.value.scrollTo({
            top: offsetTop - 20, // 距离顶部20px
            behavior: 'smooth'
        })
    } else if (targetElement) {
        // 如果没有找到滚动容器，回退到使用window
        const targetTop = targetElement.getBoundingClientRect().top + window.pageYOffset
        window.scrollTo({
            top: targetTop - 20, // 距离顶部20px
            behavior: 'smooth'
        })
    }
}

// 处理URL中的锚点
const handleAnchorFromUrl = () => {
    const { hash } = window.location
    if (hash) {
        // 延长0.5秒再处理
        setTimeout(() => {
            scrollToAnchor(hash)
        }, 500)
    }
}

// 计算商品卡片的最小宽度
const itemMinWidth = computed(() => {
    if (isMobile.value) {
        return '100%' // 移动端始终为100%
    }
    // 平板端根据屏幕方向确定列数：竖屏2列，横屏4列
    if (isTablet.value) {
        return isPortrait.value ? 'calc(50% - 20px)' : 'calc(25% - 20px)'
    }
    // PC端根据每行数量计算最小宽度
    return `calc(${100 / itemsPerRow.value}% - 20px)`
})

// 获取最早的截止时间（转换为东八区时间进行比较）
const getEarliestEndTime = (): dayjs.Dayjs | null => {
    if (!groupedProducts.value) return null

    let earliestTime: dayjs.Dayjs | null = null

    // 使用数组迭代替代 for...of 循环以符合 ESLint 规则
    Object.values(groupedProducts.value).forEach((groupItems) => {
        groupItems.forEach((item) => {
            if (item.endTime) {
                const endTimeDayjs = dayjs(item.endTime)

                if (earliestTime === null || endTimeDayjs.isBefore(earliestTime)) {
                    earliestTime = endTimeDayjs
                }
            }
        })
    })

    return earliestTime
}

// 设置刷新定时器
const setupRefreshTimer = (earliestEndTime: dayjs.Dayjs | null) => {
    // 清除现有的定时器
    if (refreshTimer.value) {
        window.clearTimeout(refreshTimer.value)
        refreshTimer.value = null
    }

    // 如果有截止时间，则设置定时器
    if (earliestEndTime !== null) {
        const now = dayjs()
        const delay = Math.max(0, earliestEndTime.diff(now))

        // 设置定时器，在截止时间到达后2秒刷新页面
        refreshTimer.value = window.setTimeout(() => {
            window.location.reload()
        }, delay + 2000) // 延迟2秒刷新
    }
}

const loadShopData = async () => {
    try {
        loading.value = true
        const response = await getMythicShopV2()

        const { data } = response
        if (response.code === 200 && data) {
            // 使用统一的数据处理函数
            processShopData(data)

            // 设置更新时间
            if (data.updateTime) {
                updateTime.value = dayjs.unix(data.updateTime).format('YYYY-MM-DD HH:mm')
            }

            // 初始化筛选器选项
            selectedCategoryTypes.value = [...availableCategoryTypes.value]

            // 初始化统计loading状态
            if (groupedProducts.value) {
                Object.values(groupedProducts.value).forEach((items) => {
                    items.forEach((item) => {
                        // 为每个商品初始化加载状态为false
                        itemStatisticsLoading.value[item.instanceId] = false
                    })
                })
            }

            // 获取最早的截止时间并设置刷新定时器
            const earliestEndTime = getEarliestEndTime()
            setupRefreshTimer(earliestEndTime)

            // 等待DOM更新后处理锚点定位
            await nextTick()
            handleAnchorFromUrl()
        } else {
            message.error('获取神话商店数据失败')
        }
    } catch (error) {
        message.error('获取神话商店数据时发生错误')
    } finally {
        loading.value = false
    }
}

// 计算每个分组的截止时间和下次刷新时间信息
const groupTimeInfo = computed(() => {
    const info: Record<string, { endTime: string; timeUntilRefresh: string }> = {}

    if (!filteredGroupedProducts.value) return info

    // 使用 forceTimeUpdate 强制重新计算
    forceTimeUpdate.value

    Object.keys(filteredGroupedProducts.value).forEach((groupName) => {
        const items = filteredGroupedProducts.value[groupName]
        const endTime = getGroupEndTime(items)
        const timeUntilRefresh = getTimeUntilRefresh(endTime)

        info[groupName] = {
            endTime,
            timeUntilRefresh
        }
    })

    return info
})

// 检查每个分组的时间是否一致
const groupTimeConsistency = computed(() => {
    const consistency: Record<string, boolean> = {}

    if (!filteredGroupedProducts.value) return consistency

    Object.keys(filteredGroupedProducts.value).forEach((groupName) => {
        const items = filteredGroupedProducts.value[groupName]
        consistency[groupName] = isGroupTimeConsistent(items)
    })

    return consistency
})

// 获取商品标签配置
const getItemTags = (categoryType: string, isChromas?: string) => {
    return getItemTagConfig(categoryType, isChromas)
}

// 新增：处理筛选器变化
const handleCategoryTypeFilterChange = (checkedValues: string[]) => {
    selectedCategoryTypes.value = checkedValues
}

// 新增：全选/反选功能
const toggleSelectAll = () => {
    if (selectedCategoryTypes.value.length === availableCategoryTypes.value.length) {
        // 如果已经全选，则清空选择
        selectedCategoryTypes.value = []
    } else {
        // 否则全选所有
        selectedCategoryTypes.value = [...availableCategoryTypes.value]
    }
}

// 新增：检查是否全选
const isAllSelected = computed(() => {
    return selectedCategoryTypes.value.length === availableCategoryTypes.value.length
})

// 新增：炫彩颜色相关状态
const chromaColors = ref<Record<string, string[] | null>>({})
const chromaLoading = ref<Record<string, boolean>>({})

// 新增：获取腾讯炫彩皮肤信息
const fetchTencentChromasInfo = async (item: Item) => {
    // 只处理炫彩皮肤
    if (item.isChromas !== '1') return

    const key = item.itemId
    // 如果已经获取过信息或正在加载中，则跳过
    if (tencentChromasInfo.value[key] || tencentChromasLoading.value[key]) {
        return
    }

    // 设置加载状态
    tencentChromasLoading.value[key] = true

    try {
        const response = await getTencentChromasInfo(item.instanceId, item.shopItemName)
        if (response.code === 200 && response.data) {
            tencentChromasInfo.value[key] = response.data
        }
    } catch (error) {
        console.error('获取臻彩信息失败:', error)
    } finally {
        tencentChromasLoading.value[key] = false
    }
}

// 新增：获取炫彩颜色的方法
const fetchChromaColor = async (item: Item, groupName: string, itemIndex: number) => {
    const chromaId = item.itemId
    const key = `${groupName}-${itemIndex}`

    // 如果已经获取过颜色或正在加载中，则跳过
    if (chromaColors.value[key] !== undefined || chromaLoading.value[key]) {
        return
    }

    // 设置加载状态
    chromaLoading.value[key] = true

    try {
        // 根据英雄ID获取PBE英雄信息
        const championId = parseInt(item.heroInfo.heroId, 10)
        if (!isNaN(championId)) {
            const res: ApiResponse<PbeChampion> = await getPbeChampionInfo(championId)

            if (res.code === 200 && res.data?.skins) {
                // 查找对应的皮肤和炫彩
                const allColors: string[] = []
                for (const skin of res.data.skins) {
                    const chroma = skin.chromas.find((c) => c.id === parseInt(chromaId, 10))
                    if (chroma && chroma.colors && chroma.colors.length > 0) {
                        // 收集所有颜色
                        allColors.push(...chroma.colors)
                    }
                }
                chromaColors.value[key] = allColors
            }
        }
    } catch (error) {
        console.error('获取炫彩颜色失败:', error)
        chromaColors.value[key] = null
    } finally {
        chromaLoading.value[key] = false
    }
}

// 获取PBE英雄信息
// 屏幕方向变化监听器引用
let handleOrientationChange: (e: MediaQueryListEvent) => void

// 新增：检查是否有同系列的臻彩皮肤
const hasSameSeriesChromas = (item: Item) => {
    if (item.isChromas !== '1') return false

    const chromasInfo = tencentChromasInfo.value[item.itemId]
    return (
        chromasInfo &&
        chromasInfo.sameSeriesTencentChromasList &&
        chromasInfo.sameSeriesTencentChromasList.length > 0
    )
}

// 新增：商品统计信息相关状态
const itemStatistics = ref<Record<string, any>>({})
const itemStatisticsLoading = ref<Record<string, boolean>>({})

// 新增：商品信息相关状态
const itemInfos = ref<Record<string, any>>({})
const itemInfoLoading = ref<Record<string, boolean>>({})

// 新增：获取商品统计信息
const fetchItemStatistics = async (item: Item) => {
    const key = item.instanceId
    // 如果已经获取过信息或正在加载中，则跳过
    if (itemStatistics.value[key] || itemStatisticsLoading.value[key]) {
        return
    }

    // 设置加载状态
    itemStatisticsLoading.value[key] = true

    try {
        const response = await queryMythicShopByInstanceId(item.instanceId)
        if (response.code === 200 && response.data) {
            itemStatistics.value[key] = response.data
        } else {
            message.error('获取商品统计信息失败')
        }
    } catch (error) {
        message.error('获取商品统计信息时发生错误')
        console.error('获取商品统计信息失败:', error)
    } finally {
        itemStatisticsLoading.value[key] = false
    }
}

// 新增：获取商品信息
const fetchItemInfo = async (item: Item) => {
    // 对于炫彩商品，直接使用已有的tencentChromasInfo数据
    if (item.isChromas === '1') {
        const key = item.itemId
        if (tencentChromasInfo.value[key]) {
            itemInfos.value[item.instanceId] = tencentChromasInfo.value[key]
        }
        return
    }

    // 其他类型商品可以在这里添加获取信息的逻辑
    // 如果需要调用接口获取商品信息，可以在这里实现
    const key = item.instanceId
    // 如果已经获取过信息或正在加载中，则跳过
    if (itemInfos.value[key] || itemInfoLoading.value[key]) {
        return
    }

    // 设置加载状态
    itemInfoLoading.value[key] = true

    try {
        // 这里可以调用获取商品信息的接口
        // 示例：const response = await fetchItemInfoApi(item.instanceId)
        // 暂时使用模拟数据
        itemInfos.value[key] = {
            name: item.shopItemName,
            category: getCategoryTypeName(item.categoryType),
            price: item.finalDelta,
            currency: item.currency.name
        }
    } catch (error) {
        message.error('获取商品信息时发生错误')
        console.error('获取商品信息失败:', error)
    } finally {
        itemInfoLoading.value[key] = false
    }
}

const handleHoverStatisticsChange = (visible: boolean, item: Item) => {
    if (visible) {
        // 当popover打开时，获取统计数据
        fetchItemStatistics(item)
    }
}

const handleItemInfoPopoverChange = (visible: boolean, item: Item) => {
    if (visible) {
        // 当popover打开时，获取商品信息
        fetchItemInfo(item)
    }
}

// 新增：获取商品上一次结束购买时间
const getLastPurchaseTime = (itemId: string) => {
    const statistics = itemStatistics.value[itemId]
    if (statistics && statistics.records && statistics.records.length > 1) {
        return formatDate(statistics.records[1].endTime)
    }
    return '暂无数据'
}

// 组件挂载时加载数据
// 新增：设置精确的时间更新定时器
const setupTimeUpdateTimer = () => {
    // 清除现有定时器
    if (timeUpdateTimer.value) {
        window.clearTimeout(timeUpdateTimer.value)
        timeUpdateTimer.value = null
    }

    // 计算到下一分钟开始的精确延迟时间
    const now = new Date()
    const delay = (60 - now.getSeconds()) * 1000 - now.getMilliseconds()

    // 第一次触发在下一分钟开始时
    timeUpdateTimer.value = window.setTimeout(() => {
        forceTimeUpdate.value = !forceTimeUpdate.value
        // 之后每分钟触发一次
        timeUpdateTimer.value = window.setInterval(() => {
            forceTimeUpdate.value = !forceTimeUpdate.value
        }, 60000)
    }, delay)
}

onMounted(() => {
    loadShopData()
    // 获取具有 lol-mythic-shop-page-v2 类的元素作为滚动容器
    scrollContainer.value = document.querySelector('.lol-mythic-shop-page-v2') || null

    // 监听屏幕方向变化
    const mediaQuery = window.matchMedia('(orientation: portrait)')
    handleOrientationChange = (e: MediaQueryListEvent) => {
        isPortrait.value = e.matches
    }
    mediaQuery.addEventListener('change', handleOrientationChange)

    // 设置基于实际时间的定时器（当实际时间过去一分钟就触发）
    setupTimeUpdateTimer()
})

// 组件卸载时清除定时器
onUnmounted(() => {
    if (refreshTimer.value) {
        window.clearTimeout(refreshTimer.value)
        refreshTimer.value = null
    }

    // 清除时间更新定时器
    if (timeUpdateTimer.value) {
        window.clearInterval(timeUpdateTimer.value)
        timeUpdateTimer.value = null
    }

    // 移除屏幕方向变化监听器
    const mediaQuery = window.matchMedia('(orientation: portrait)')
    if (handleOrientationChange) {
        mediaQuery.removeEventListener('change', handleOrientationChange)
    }
})

// 新增：获取壁纸信息的方法
const fetchWallpaperInfo = async (item: Item, groupName: string) => {
    // 只处理皮肤且不是炫彩的情况
    if (item.categoryType !== 'CHAMPION_SKIN' || item.isChromas === '1') return

    const key = item.instanceId
    // 如果已经获取过信息或正在加载中，则跳过
    if (wallpaperInfo.value[key] !== undefined || wallpaperLoading.value[key]) {
        return
    }

    // 设置加载状态
    wallpaperLoading.value[key] = true

    try {
        const response: ApiResponse<Wallpaper[]> = await getWallpaperByInstanceId(key)
        if (response.code === 200 && response.data) {
            wallpaperInfo.value[key] = response.data

            // 创建新的对象数组而不是直接修改参数属性
            groupedProducts.value[groupName] = groupedProducts.value[groupName].map((itm) => {
                if (itm.instanceId === key) {
                    return {
                        ...itm,
                        wallpaperList: response.data
                    }
                }
                return itm
            })
        } else {
            wallpaperInfo.value[key] = null
        }
    } catch (error) {
        console.error('获取壁纸信息失败:', error)
        wallpaperInfo.value[key] = null
    } finally {
        wallpaperLoading.value[key] = false
    }
}

// 新增：在图片加载完成后获取炫彩颜色
const onImageLoad = (item: Item, groupName: string, itemIndex: number) => {
    if (item.isChromas === '1') {
        // 获取腾讯炫彩皮肤信息
        fetchTencentChromasInfo(item)
        // 获取炫彩颜色
        fetchChromaColor(item, groupName, itemIndex)
    } else if (item.categoryType === 'CHAMPION_SKIN') {
        // 获取壁纸信息（仅对皮肤且非炫彩）
        fetchWallpaperInfo(item, groupName)
    }
}

// 新增：检查是否有动态视频壁纸
const hasVideoWallpaper = (item: Item): boolean => {
    return !!(
        item.wallpaperList &&
        Array.isArray(item.wallpaperList) &&
        item.wallpaperList.some((wallpaper) => wallpaper.type === 2)
    )
}

// 新增：获取动态视频壁纸URL
const getVideoWallpaperUrl = (item: Item): string | undefined => {
    if (!item.wallpaperList || !Array.isArray(item.wallpaperList)) {
        return undefined
    }

    const videoWallpaper = item.wallpaperList.find((wallpaper) => wallpaper.type === 2)
    return videoWallpaper ? videoWallpaper.url : undefined
}

const getVideoImgUrl = (item: Item): string | undefined => {
    if (!item.wallpaperList || !Array.isArray(item.wallpaperList)) {
        return undefined
    }

    const videoWallpaper = item.wallpaperList.find((wallpaper) => wallpaper.type === 1)
    return videoWallpaper ? videoWallpaper.url : undefined
}
</script>

<template>
    <div class="mythic-shop">
        <div class="shop-header">
            <h1 @click="$router.push('/')" class="clickable-header">
                <LogoSvg class="logo" :title="`${projectTitle} - ${projectSlogan}`" />
                英雄联盟神话商店
            </h1>
            <p v-if="updateTime" class="update-time">数据更新时间: {{ updateTime }}</p>
        </div>

        <a-spin :spinning="loading" size="large" />
        <div v-if="shopData" class="shop-content">
            <!-- 左侧锚点导航 (仅在PC端显示) -->
            <div class="anchor-wrapper" :class="{ 'mobile-hidden': isMobile }">
                <a-card class="category-card">
                    <a-anchor
                        :items="anchorItems"
                        class="category-anchor"
                        :targetOffset="targetOffset"
                        :get-container="() => scrollContainer"
                    />
                </a-card>
            </div>

            <!-- 右侧内容区域 -->
            <div class="content-wrapper">
                <!-- 排序控制区域 -->
                <a-card class="sort-control-card">
                    <a-flex gap="small">
                        <span>商品排序</span>
                        <a-switch
                            v-model:checked="isSortingEnabled"
                            checked-children="开"
                            un-checked-children="关"
                        />
                        <span v-if="isSortingEnabled" class="sort-enabled-text">已启用排序</span>
                        <span v-else class="sort-disabled-text">未启用排序</span>

                        <!-- 排序规则说明 -->
                        <a-popover placement="bottom" trigger="hover">
                            <template #content>
                                <div class="sort-rule-content">
                                    <div class="sort-rule-title">排序规则：</div>
                                    <div
                                        v-for="(rule, index) in sortRuleDescription"
                                        :key="index"
                                        class="sort-rule-item"
                                    >
                                        {{ rule }}
                                    </div>
                                </div>
                            </template>
                            <question-circle-outlined class="sort-help-icon" />
                        </a-popover>
                    </a-flex>
                </a-card>

                <!-- 筛选控制区域 -->
                <a-card class="filter-control-card">
                    <a-flex gap="small">
                        <span class="filter-title">商品筛选</span>
                        <a-button
                            :icon="h(RedoOutlined)"
                            size="small"
                            title="重置筛选"
                            @click="selectedCategoryTypes = [...availableCategoryTypes]"
                        />

                        <a-button size="small" @click="toggleSelectAll">
                            {{ isAllSelected ? '取消全选' : '全选' }}
                        </a-button>

                        <a-checkbox-group
                            v-model:value="selectedCategoryTypes"
                            @change="handleCategoryTypeFilterChange"
                        >
                            <a-checkbox
                                v-for="categoryType in availableCategoryTypes"
                                :key="categoryType"
                                :value="categoryType"
                            >
                                {{
                                    categoryType === 'CHROMAS'
                                        ? '炫彩'
                                        : getCategoryTypeName(categoryType)
                                }}
                            </a-checkbox>
                        </a-checkbox-group>
                    </a-flex>
                </a-card>

                <a-card
                    v-for="(items, groupName) in orderedGroupedProducts"
                    :id="getCategoryAnchorId(groupName)"
                    :key="groupName"
                    :title="getCategoryName(groupName)"
                    class="product-section-card"
                >
                    <template #extra> {{ items.length }} 件商品</template>
                    <div class="product-section">
                        <!-- 显示截止时间和下次刷新时间（时间一致时在分组标题下统一显示） -->
                        <a-space direction="vertical" class="full-width-space">
                            <a-alert
                                v-if="groupTimeInfo[groupName] && groupTimeConsistency[groupName]"
                                type="info"
                                show-icon
                                class="section-time-info"
                            >
                                <template #message>
                                    <div class="time-item">
                                        <span class="time-label">距离下次刷新：</span>
                                        <span class="time-value"
                                            >剩余{{
                                                groupTimeInfo[groupName].timeUntilRefresh +
                                                (forceTimeUpdate.value ? '' : '')
                                            }}</span
                                        >
                                    </div>
                                    <div class="time-item">
                                        <span class="time-label">截止时间：</span>
                                        <span class="time-value">{{
                                            formatDate(groupTimeInfo[groupName].endTime)
                                        }}</span>
                                    </div>
                                </template>
                            </a-alert>

                            <div class="product-grid">
                                <a-card
                                    v-for="(item, itemIndex) in items"
                                    :key="itemIndex"
                                    class="product-card"
                                    hoverable
                                    :class="{
                                        'chromas-card': item.isChromas === '1',
                                        'ward-skin-card': item.categoryType === 'WARD_SKIN'
                                    }"
                                >
                                    <template #cover>
                                        <div
                                            class="product-image"
                                            :class="{
                                                'chromas-image': item.isChromas === '1',
                                                'ward-skin-image':
                                                    item.categoryType === 'WARD_SKIN',
                                                'summoner-icon-image':
                                                    item.categoryType === 'SUMMONER_ICON' &&
                                                    isMobile,
                                                'emote-image': item.categoryType === 'EMOTE'
                                            }"
                                        >
                                            <!-- 如果有动态视频壁纸，则显示视频 -->
                                            <template v-if="hasVideoWallpaper(item)">
                                                <video
                                                    :ref="
                                                        (el) => {
                                                            if (el && itemIndex !== undefined) {
                                                                if (!productImages.value) {
                                                                    productImages.value = {}
                                                                }
                                                                productImages.value[
                                                                    `${groupName}-${itemIndex}`
                                                                ] = el
                                                            }
                                                        }
                                                    "
                                                    @click="
                                                        (event) =>
                                                            setImgVisible(
                                                                true,
                                                                getVideoImgUrl(item)
                                                            )
                                                    "
                                                    :src="getVideoWallpaperUrl(item)"
                                                    autoplay
                                                    muted
                                                    loop
                                                    playsinline
                                                    class="product-video"
                                                />
                                            </template>
                                            <!-- 否则显示图片 -->
                                            <template v-else>
                                                <img
                                                    :ref="
                                                        (el) => {
                                                            if (el && itemIndex !== undefined) {
                                                                if (!productImages.value) {
                                                                    productImages.value = {}
                                                                }
                                                                productImages.value[
                                                                    `${groupName}-${itemIndex}`
                                                                ] = el
                                                            }
                                                        }
                                                    "
                                                    @click="
                                                        (event) =>
                                                            setImgVisible(
                                                                true,
                                                                event.target.src,
                                                                item
                                                            )
                                                    "
                                                    @load="onImageLoad(item, groupName, itemIndex)"
                                                    :src="item.assetsUrl || item.bakAssetsUrl"
                                                    :alt="item.shopItemName"
                                                    loading="lazy"
                                                    @error="
                                                        (e) => {
                                                            const target = e.target
                                                            if (
                                                                item.bakAssetsUrl &&
                                                                target.src !== item.bakAssetsUrl
                                                            ) {
                                                                target.src = item.bakAssetsUrl
                                                            }
                                                        }
                                                    "
                                                />
                                            </template>
                                            <!-- 显示截止时间和下次刷新时间（时间不一致时在商品右上角显示） -->
                                            <div
                                                class="product-time-info"
                                                v-if="!groupTimeConsistency[groupName]"
                                            >
                                                <span class="time-value"
                                                    >剩余{{
                                                        getTimeUntilRefresh(item.endTime) +
                                                        (forceTimeUpdate.value ? '' : '')
                                                    }}</span
                                                >
                                            </div>

                                            <!-- 炫彩颜色圆圈 -->
                                            <ChromaColorCircle
                                                v-if="item.isChromas === '1'"
                                                :colors="chromaColors[`${groupName}-${itemIndex}`]"
                                                :loading="
                                                    chromaLoading[`${groupName}-${itemIndex}`]
                                                "
                                            />
                                        </div>
                                    </template>

                                    <template #actions>
                                        <eye-outlined
                                            key="preview"
                                            title="预览"
                                            @click="
                                                () => {
                                                    const imgElement =
                                                        productImages.value[
                                                            `${groupName}-${itemIndex}`
                                                        ]
                                                    if (imgElement) {
                                                        setImgVisible(true, imgElement.src, item)
                                                    } else {
                                                        setImgVisible(
                                                            true,
                                                            item.assetsUrl || item.bakAssetsUrl,
                                                            item
                                                        )
                                                    }
                                                }
                                            "
                                        />
                                        <a-popover
                                            placement="top"
                                            :title="`“${item.shopItemName}”统计数据`"
                                            @openChange="
                                                (visible) =>
                                                    handleHoverStatisticsChange(visible, item)
                                            "
                                        >
                                            <template #content>
                                                <a-spin
                                                    :spinning="
                                                        itemStatisticsLoading[item.instanceId]
                                                    "
                                                >
                                                    <div class="item-statistics-popover">
                                                        <a-statistic
                                                            title="轮换次数"
                                                            :value="
                                                                itemStatistics[item.instanceId]
                                                                    ?.total || 0
                                                            "
                                                        />
                                                        <a-statistic
                                                            title="上一次结束购买时间"
                                                            :value="
                                                                getLastPurchaseTime(item.instanceId)
                                                            "
                                                        />
                                                        <a-alert
                                                            style="margin-top: 10px"
                                                            message="统计数据自 2025-09-25 起"
                                                            banner
                                                        />
                                                    </div>
                                                </a-spin>
                                            </template>
                                            <bar-chart-outlined key="statistics" title="统计" />
                                        </a-popover>

                                        <ItemInfoPopover
                                            v-if="item.isChromas === '1'"
                                            :item="item"
                                            :tencent-chromas-info="tencentChromasInfo[item.itemId]"
                                            :tencent-chromas-loading="
                                                tencentChromasLoading[item.itemId]
                                            "
                                            :item-info="itemInfos[item.instanceId]"
                                            :item-info-loading="itemInfoLoading[item.instanceId]"
                                            @popover-change="
                                                (visible) =>
                                                    handleItemInfoPopoverChange(visible, item)
                                            "
                                            :fetch-item-info="fetchItemInfo"
                                            :set-img-visible="setImgVisible"
                                        />

                                        <a-dropdown :trigger="['hover']">
                                            <MoreOutlined />
                                            <template #overlay>
                                                <a-menu>
                                                    <a-menu-item
                                                        v-for="action in getFilteredActions(
                                                            item,
                                                            groupName
                                                        )"
                                                        :key="action.key"
                                                        @click="
                                                            () =>
                                                                handleMoreAction(
                                                                    action.key,
                                                                    item,
                                                                    groupName
                                                                )
                                                        "
                                                    >
                                                        <icon-font
                                                            style="margin-right: 8px"
                                                            :type="action.icon"
                                                            v-if="action.icon"
                                                        />
                                                        <span :style="{ fontWeight: 'bold' }">
                                                            {{
                                                                typeof action.label === 'function'
                                                                    ? action.label(
                                                                          item.shopItemName
                                                                      )
                                                                    : action.label
                                                            }}
                                                        </span>
                                                    </a-menu-item>
                                                </a-menu>
                                            </template>
                                        </a-dropdown>
                                    </template>

                                    <a-card-meta>
                                        <template #description>
                                            <a-typography
                                                class="product-name"
                                                :title="item.shopItemName"
                                                :ellipsis="{
                                                    rows: 2
                                                }"
                                            >
                                                <a-typography-title :level="5">
                                                    {{ item.shopItemName }}
                                                    <a-popover
                                                        v-if="hasSameSeriesChromas(item)"
                                                        placement="top"
                                                        trigger="hover"
                                                        title="同系列臻彩皮肤"
                                                    >
                                                        <template #content>
                                                            <a-space direction="vertical">
                                                                <a-typography-link
                                                                    v-for="chroma in tencentChromasInfo[
                                                                        item.itemId
                                                                    ]?.sameSeriesTencentChromasList"
                                                                    :key="chroma.instanceId"
                                                                    @click="
                                                                        () =>
                                                                            setImgVisible(
                                                                                true,
                                                                                `https://game.gtimg.cn/images/lol/act/a20230715chromahub/skin/site3-${chroma.instanceId}.jpg`
                                                                            )
                                                                    "
                                                                    >{{ chroma.name }}
                                                                    <eye-outlined
                                                                /></a-typography-link>
                                                            </a-space>
                                                        </template>
                                                        <exclamation-circle-outlined
                                                            class="same-series-icon"
                                                        />
                                                    </a-popover>
                                                </a-typography-title>
                                            </a-typography>
                                            <div class="product-meta">
                                                <!-- 价格行 -->
                                                <div
                                                    class="price-row"
                                                    :title="item.finalDelta + item.currency.name"
                                                >
                                                    <img
                                                        :src="item.currency.iconUrl"
                                                        :alt="item.currency.name"
                                                        class="currency-icon"
                                                    />
                                                    <span class="price">
                                                        {{ item.finalDelta }}
                                                    </span>
                                                </div>

                                                <!-- 标签行 -->
                                                <div class="tags-row">
                                                    <a-tag
                                                        v-for="(tag, tagIndex) in getItemTags(
                                                            item.categoryType,
                                                            item.isChromas
                                                        )"
                                                        :key="tagIndex"
                                                        :color="tag.color"
                                                        class="product-tag"
                                                    >
                                                        {{ tag.text }}
                                                    </a-tag>
                                                    <!-- 炫彩皮肤标签 -->
                                                    <a-tag
                                                        v-if="item.isChromas === '1'"
                                                        :color="
                                                            tencentChromasInfo[item.itemId]
                                                                ? tencentChromasInfo[item.itemId]
                                                                      .tencentChromas
                                                                    ? 'purple'
                                                                    : 'cyan'
                                                                : 'default'
                                                        "
                                                        class="product-tag"
                                                    >
                                                        {{
                                                            tencentChromasInfo[item.itemId] &&
                                                            tencentChromasInfo[item.itemId]
                                                                .tencentChromas
                                                                ? '臻彩'
                                                                : '非臻彩'
                                                        }}
                                                    </a-tag>
                                                </div>
                                            </div>
                                        </template>
                                    </a-card-meta>
                                </a-card>
                            </div>
                        </a-space>
                    </div>
                </a-card>
            </div>
        </div>
    </div>
    <a-image
        :width="200"
        :src="previewImgUrl"
        :style="{ display: 'none' }"
        :preview="{
            visible: imgVisible,
            onVisibleChange: setImgVisible
        }"
    >
    </a-image>
    <a-back-top :visibilityHeight="200" :target="() => scrollContainer" />
</template>

<style lang="scss" scoped>
.mythic-shop {
    padding: 20px;
    max-width: 1200px;
    margin: 0 auto;
    min-height: 100%;

    :deep(.ant-spin) {
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 300px;
    }

    .shop-header {
        text-align: center;
        margin-bottom: 30px;

        h1 {
            font-size: 2.5rem;
            margin-bottom: 10px;
            color: #d4af37;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 0.5rem;

            .logo {
                width: 1em;
                height: 1em;
            }
        }

        .subtitle {
            font-size: 1.1rem;
            color: #666;
        }

        .update-time {
            font-size: 0.9rem;
            color: #888;
            margin-top: 5px;
        }
    }

    .shop-content {
        display: flex;
        gap: 20px;
        margin-bottom: 40px;

        .anchor-wrapper {
            flex: 0 0 200px;

            &.mobile-hidden {
                display: none;
            }

            .category-card {
                border-radius: 8px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                position: sticky;
                top: 20px;
            }
        }

        .content-wrapper {
            flex: 1;

            .sort-control-card {
                border-radius: 8px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                margin-bottom: 20px;
            }

            .filter-control-card {
                border-radius: 8px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
                margin-bottom: 20px;

                .filter-control-container {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    flex-wrap: wrap;

                    .filter-title {
                        font-weight: bold;
                    }
                }
            }

            .product-section-card {
                margin-bottom: 20px;
                border-radius: 8px;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
            }

            .section-title {
                font-size: calc(var(--sizeXL) * 1px);
                //font-size: var(--sizeXL);
                margin-bottom: 0 !important;
            }

            .product-section {
                .product-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(v-bind(itemMinWidth), 1fr));
                    gap: 20px;

                    .product-card {
                        border-radius: 8px;
                        overflow: hidden;
                        transition: transform 0.3s, box-shadow 0.3s;

                        &:hover {
                            transform: translateY(-5px);
                            box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
                        }

                        :deep(.ant-card-cover) {
                            height: 200px;
                            overflow: hidden;
                            position: relative;

                            img {
                                width: 100%;
                                height: 100%;
                                object-fit: cover;
                                transition: transform 0.3s;
                            }

                            &:hover img {
                                transform: scale(1.05);
                            }
                        }

                        :deep(.ant-card-body) {
                            padding: 16px;
                        }

                        :deep(.ant-card-meta) {
                            .ant-card-meta-description {
                                .product-name {
                                    min-height: 56px;
                                }

                                .product-meta {
                                    .price-row {
                                        display: flex;
                                        align-items: center;
                                        margin-bottom: 8px;

                                        .currency-icon {
                                            width: 24px;
                                            height: 24px;
                                            margin-right: 2px;
                                        }

                                        .price {
                                            font-size: 1.4rem;
                                            font-weight: bold;
                                            color: #d4af37;
                                            line-height: 1;
                                        }
                                    }

                                    .tags-row {
                                        .product-tag {
                                            margin-right: 8px;
                                            font-size: 0.75rem;
                                            border-radius: 4px;
                                        }
                                    }
                                }
                            }
                        }

                        .product-image {
                            height: 200px;
                            overflow: hidden;
                            position: relative;

                            img,
                            video {
                                width: 100%;
                                height: 100%;
                                object-fit: cover;
                                transition: transform 0.3s;
                            }

                            &:hover img,
                            &:hover video {
                                transform: scale(1.05);
                            }

                            &.chromas-image,
                            &.summoner-icon-image,
                            &.emote-image,
                            &.ward-skin-image {
                                background-color: rgba(0, 0, 0, 0.8);

                                img,
                                video {
                                    object-fit: contain;
                                    background-color: transparent;
                                }
                            }

                            .product-time-info {
                                position: absolute;
                                top: 10px;
                                right: 10px;
                                background-color: rgba(0, 0, 0, 0.7);
                                color: white;
                                padding: 4px 8px;
                                border-radius: 4px;
                                font-size: 0.85rem;
                                z-index: 1;
                            }

                            .product-video {
                                width: 100%;
                                height: 100%;
                                object-fit: cover;
                            }
                        }
                    }
                }
            }
        }
    }

    // 暗色主题适配 - 商品名称
    [data-theme='dark'] .product-name {
        color: #fff;
    }

    // 添加的行内样式对应的类
    .clickable-header {
        cursor: pointer;
    }

    .sort-enabled-text {
        color: var(--primaryColor);
    }

    .sort-disabled-text {
        color: #ccc;
    }

    .sort-rule-content {
        font-size: 12px;
        max-width: 300px;
    }

    .sort-rule-title {
        margin-bottom: 8px;
        font-weight: bold;
    }

    .sort-rule-item {
        margin-bottom: 4px;
    }

    .sort-help-icon {
        color: var(--primaryColor);
        font-size: 14px;
    }

    .full-width-space {
        width: 100%;
    }

    .same-series-icon {
        color: #ff4d4f;
        margin-left: 4px;
        cursor: pointer;
    }
}

.item-statistics-popover {
    //min-height: 150px;
    min-width: 227px;
}

// 暗色主题适配
[data-theme='dark'] .mythic-shop {
    .shop-header {
        .subtitle {
            color: #aaa;
        }

        .update-time {
            color: #888;
        }
    }

    .shop-content {
        .anchor-wrapper {
            .category-card {
                background: #1f1f1f;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
            }
        }

        .content-wrapper {
            .sort-control-card {
                background: #1f1f1f;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
            }

            .product-section-card {
                background: #1f1f1f;
                box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
            }

            .product-section {
                .product-grid {
                    .product-card {
                        background: #1f1f1f;
                        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);

                        &:hover {
                            box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
                        }

                        :deep(.ant-card-meta) {
                            .ant-card-meta-description {
                                .product-name-container {
                                    .product-name {
                                        color: #fff;
                                    }
                                }

                                .product-meta {
                                    .tags-row {
                                        .product-tag {
                                            color: #fff;
                                        }
                                    }

                                    .price-row {
                                        .price {
                                            color: #d4af37;
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

// 移动端适配 - 隐藏锚点组件
@media (max-width: 768px) {
    .mythic-shop {
        padding: 10px;

        .shop-content {
            flex-direction: column;

            .anchor-wrapper {
                flex: 0 0 auto;
                margin-bottom: 20px;

                &.mobile-hidden {
                    display: none;
                }

                .category-card {
                    position: static;
                }
            }

            .product-grid {
                grid-template-columns: 1fr !important;
            }

            // 防止筛选标题在小屏幕上换行
            .filter-title {
                white-space: nowrap;
            }
        }
    }
}
</style>
