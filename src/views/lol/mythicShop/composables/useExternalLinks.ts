import type { Item } from '../types'
import { MYTHIC_SHOP_GROUPS } from '../constants'

/**
 * 外部链接操作 composable
 * 管理"更多操作"菜单中的外部跳转逻辑
 */

/* eslint-disable no-unused-vars */
interface ActionItem {
    key: string
    label: (itemName: string) => string
    icon: string
    action: (item: Item, groupName?: string) => void
    condition: (item: Item, groupName?: string) => boolean
}
/* eslint-enable no-unused-vars */

// eslint-disable-next-line import/prefer-default-export
export function useExternalLinks() {
    const actions: ActionItem[] = [
        {
            key: 'bilibiliUp',
            label: (name) => `在B站UP主【@白礼白里白】空间搜索"${name}"相关内容`,
            icon: 'icon-bzhan',
            action: (item, groupName) => {
                let keyword = item.shopItemName
                if (
                    groupName === MYTHIC_SHOP_GROUPS.WEEKLY_ROTATION.key &&
                    item.isChromas === '1'
                ) {
                    keyword = '代币炫彩'
                } else if (keyword) {
                    keyword = keyword.replace('带边框和图标', '')
                }
                window.open(
                    `https://space.bilibili.com/9385598/search?keyword=${encodeURIComponent(
                        keyword
                    )}`,
                    '_blank'
                )
            },
            condition: () => true
        },
        {
            key: 'bilibili',
            label: (name) => `在B站搜索"${name}"相关内容`,
            icon: 'icon-bzhan',
            action: (item) => {
                window.open(
                    `https://search.bilibili.com/all?keyword=${encodeURIComponent(
                        item.shopItemName
                    )}`,
                    '_blank'
                )
            },
            condition: () => true
        },
        {
            key: 'Khada_CN',
            label: (name) => `在【布锅锅 x 卡达】查看"${name}"的3D模型`,
            icon: 'icon-Khada',
            action: (item) => {
                const base = 'https://3d.buguoguo.cn/model-viewer'
                const url =
                    item.isChromas === '1'
                        ? `${base}?id=${item.cuSkinInfo?.source || ''}&chroma=${item.itemId}`
                        : `${base}?id=${item.itemId}`
                window.open(url, '_blank')
            },
            condition: (item) => item.categoryType === 'CHAMPION_SKIN'
        },
        {
            key: 'Khada',
            label: (name) => `在卡达查看"${name}"的3D模型`,
            icon: 'icon-Khada',
            action: (item) => {
                const base = 'https://modelviewer.lol/model-viewer'
                const url =
                    item.isChromas === '1'
                        ? `${base}?id=${item.cuSkinInfo?.source || ''}&chroma=${item.itemId}`
                        : `${base}?id=${item.itemId}`
                window.open(url, '_blank')
            },
            condition: (item) => item.categoryType === 'CHAMPION_SKIN'
        }
    ]

    const getFilteredActions = (item: Item, groupName?: string) => {
        return actions.filter((a) => a.condition(item, groupName))
    }

    const handleAction = (actionKey: string, item: Item, groupName?: string) => {
        const action = actions.find((a) => a.key === actionKey)
        action?.action(item, groupName)
    }

    return { getFilteredActions, handleAction }
}
