import type { Ref } from 'vue'
import { ref } from 'vue'
import type { Item, MythicShopData } from '../types'

/**
 * 神话商店原始数据处理 composable
 * 负责将 API 返回的数据按分组处理并补全图片地址
 */
// eslint-disable-next-line import/prefer-default-export
export function useMythicShopData() {
    const shopData = ref<MythicShopData | null>(null)
    const groupedProducts = ref<Record<string, Item[]>>({})

    const processShopData = (data: MythicShopData) => {
        shopData.value = data

        const groups: Record<string, Item[]> = {}

        data.catalogs.forEach((catalog) => {
            const groupKey = catalog.catalog.key
            if (!groups[groupKey]) groups[groupKey] = []

            catalog.items.forEach((item) => {
                let { assetsUrl } = item
                let bakAssetsUrl: string | undefined

                // 皮肤（非炫彩）：补全原画地址
                if (item.categoryType === 'CHAMPION_SKIN' && item.isChromas !== '1') {
                    const baseUrl = '//game.gtimg.cn/images/lol/act/img/skinsource/'
                    const bigImgBaseUrl = '//game.gtimg.cn/images/lol/act/img/skin/big_'

                    bakAssetsUrl = `${bigImgBaseUrl}${item.instanceId}.jpg`

                    if (
                        item.heroInfo?.alias &&
                        (!item.assetsUrl || !item.assetsUrl.includes(baseUrl))
                    ) {
                        // 灰烬骑士 莫德凯撒 官方原画不存在
                        if (item.instanceId !== '745c2445-c6da-4335-aefd-16cc5e792058') {
                            assetsUrl = `${baseUrl}${item.heroInfo.alias}_${item.instanceId}.jpg`
                        }
                    }
                }

                // 炫彩：补全备用图片地址
                if (item.isChromas === '1' && item.heroInfo?.heroId) {
                    bakAssetsUrl = `//game.gtimg.cn/images/lol/act/img/chromas/${item.heroInfo.heroId}/${item.itemId}.png`
                }

                // CommunityDragon 自建源失败时兜底到国内镜像（全小写路径）
                if (!bakAssetsUrl && assetsUrl?.includes('communitydragon.breadj.com/')) {
                    bakAssetsUrl = assetsUrl
                        .replace('communitydragon.breadj.com/', 'communitydragon.buguoguo.cn/')
                        .toLowerCase()
                }

                groups[groupKey].push({
                    ...item,
                    assetsUrl,
                    bakAssetsUrl
                } as Item)
            })
        })

        groupedProducts.value = groups
    }

    return {
        shopData: shopData as Ref<MythicShopData | null>,
        groupedProducts: groupedProducts as Ref<Record<string, Item[]>>,
        processShopData
    }
}
