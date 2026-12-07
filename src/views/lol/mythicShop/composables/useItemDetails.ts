import { ref } from 'vue'
import { message } from 'antdv-next'
import { getTencentChromasInfo, queryMythicShopByInstanceId } from '@/api/lol/mythicShop'
import { getPbeChampionInfo, getWallpaperByInstanceId } from '@/api/lol/baseInfo'
import type { ApiResponse } from '@/utils/request'
import type { PbeChampion } from '@/types/lol/pbe_champion.d'
import type { ChromasVO } from '@/types/lol/chromas_vo.d'
import type { Wallpaper } from '@/store/modules/BackgroundStore'
import type { Item } from '../types'
import { formatDate, getCategoryTypeName } from '../helpers'

/**
 * 商品详情数据管理 composable
 * 负责炫彩信息、壁纸、统计数据等懒加载逻辑
 */
// eslint-disable-next-line import/prefer-default-export
export function useItemDetails(groupedProducts: { value: Record<string, Item[]> }) {
    // 腾讯炫彩信息
    const tencentChromasInfo = ref<Record<string, ChromasVO>>({})
    const tencentChromasLoading = ref<Record<string, boolean>>({})

    // 炫彩颜色
    const chromaColors = ref<Record<string, string[] | null>>({})
    const chromaLoading = ref<Record<string, boolean>>({})

    // 壁纸信息
    const wallpaperInfo = ref<Record<string, Wallpaper[] | null>>({})
    const wallpaperLoading = ref<Record<string, boolean>>({})

    // 商品统计
    const itemStatistics = ref<Record<string, any>>({})
    const itemStatisticsLoading = ref<Record<string, boolean>>({})

    // 商品信息
    const itemInfos = ref<Record<string, any>>({})
    const itemInfoLoading = ref<Record<string, boolean>>({})

    /**
     * 通用的懒加载封装：避免重复请求
     */
    /**
     * 通用的懒加载封装：避免重复请求
     */
    // eslint-disable-next-line no-param-reassign
    async function lazyFetch<T>(
        key: string,
        cache: Record<string, T>,
        loadingMap: Record<string, boolean>,
        fetcher: () => Promise<T | null>
    ) {
        if (cache[key] !== undefined || loadingMap[key]) return
        // eslint-disable-next-line no-param-reassign
        loadingMap[key] = true
        try {
            const result = await fetcher()
            // eslint-disable-next-line no-param-reassign
            if (result !== null) cache[key] = result
        } finally {
            // eslint-disable-next-line no-param-reassign
            loadingMap[key] = false
        }
    }

    // 获取腾讯炫彩信息
    const fetchTencentChromasInfo = async (item: Item) => {
        if (item.isChromas !== '1') return

        await lazyFetch(
            item.itemId,
            tencentChromasInfo.value,
            tencentChromasLoading.value,
            async () => {
                const res = await getTencentChromasInfo(item.instanceId, item.shopItemName)
                return res.code === 200 && res.data ? res.data : null
            }
        )
    }

    // 获取炫彩颜色
    const fetchChromaColor = async (item: Item, groupName: string, itemIndex: number) => {
        const key = `${groupName}-${itemIndex}`

        await lazyFetch(key, chromaColors.value, chromaLoading.value, async () => {
            if (!item.heroInfo?.heroId) return null
            const championId = parseInt(item.heroInfo.heroId, 10)
            if (Number.isNaN(championId)) return null

            const res: ApiResponse<PbeChampion> = await getPbeChampionInfo(championId)
            if (res.code !== 200 || !res.data?.skins) return null

            const colors: string[] = []
            res.data.skins.forEach((skin) => {
                const chroma = skin.chromas.find((c) => c.id === parseInt(item.itemId, 10))
                if (chroma?.colors?.length) colors.push(...chroma.colors)
            })
            return colors.length > 0 ? colors : null
        })
    }

    // 获取壁纸信息
    const fetchWallpaperInfo = async (item: Item, groupName: string) => {
        if (item.categoryType !== 'CHAMPION_SKIN' || item.isChromas === '1') return

        const key = item.instanceId

        await lazyFetch(key, wallpaperInfo.value, wallpaperLoading.value, async () => {
            const res: ApiResponse<Wallpaper[]> = await getWallpaperByInstanceId(key)
            if (res.code !== 200 || !res.data) return null

            // 更新 groupedProducts 中对应商品的壁纸数据
            if (groupedProducts.value[groupName]) {
                // eslint-disable-next-line no-param-reassign
                groupedProducts.value[groupName] = groupedProducts.value[groupName].map((itm) =>
                    itm.instanceId === key ? { ...itm, wallpaperList: res.data } : itm
                )
            }
            return res.data
        })
    }

    // 获取商品统计信息
    const fetchItemStatistics = async (item: Item) => {
        await lazyFetch(
            item.instanceId,
            itemStatistics.value,
            itemStatisticsLoading.value,
            async () => {
                const res = await queryMythicShopByInstanceId(item.instanceId)
                if (res.code === 200 && res.data) return res.data
                message.error('获取商品统计信息失败')
                return null
            }
        )
    }

    // 获取商品信息（用于 ItemInfoPopover）
    const fetchItemInfo = async (item: Item) => {
        // 炫彩商品优先使用已缓存的 tencentChromasInfo，未加载时按需补拉
        if (item.isChromas === '1') {
            if (!tencentChromasInfo.value[item.itemId]) {
                await fetchTencentChromasInfo(item)
            }
            const chromasData = tencentChromasInfo.value[item.itemId]
            if (chromasData) itemInfos.value[item.instanceId] = chromasData
            return
        }

        await lazyFetch(item.instanceId, itemInfos.value, itemInfoLoading.value, async () => ({
            name: item.shopItemName,
            category: getCategoryTypeName(item.categoryType),
            price: item.finalDelta,
            currency: item.currency?.name || '未知货币'
        }))
    }

    // 图片加载完成后的回调
    const onImageLoad = (item: Item, groupName: string, itemIndex: number) => {
        if (item.isChromas === '1') {
            fetchTencentChromasInfo(item)
            fetchChromaColor(item, groupName, itemIndex)
        } else if (item.categoryType === 'CHAMPION_SKIN') {
            fetchWallpaperInfo(item, groupName)
        }
    }

    // 获取上一次结束购买时间
    const getLastPurchaseTime = (instanceId: string) => {
        const stats = itemStatistics.value[instanceId]
        if (stats?.records?.length > 1) return formatDate(stats.records[1].endTime)
        return '暂无数据'
    }

    // 检查是否有同系列臻彩
    const hasSameSeriesChromas = (item: Item) => {
        if (item.isChromas !== '1') return false
        const info = tencentChromasInfo.value[item.itemId]
        return !!info?.sameSeriesTencentChromasList?.length
    }

    return {
        tencentChromasInfo,
        tencentChromasLoading,
        chromaColors,
        chromaLoading,
        wallpaperInfo,
        wallpaperLoading,
        itemStatistics,
        itemStatisticsLoading,
        itemInfos,
        itemInfoLoading,
        fetchTencentChromasInfo,
        fetchChromaColor,
        fetchWallpaperInfo,
        fetchItemStatistics,
        fetchItemInfo,
        onImageLoad,
        getLastPurchaseTime,
        hasSameSeriesChromas
    }
}
