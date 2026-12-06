import { computed, ref } from 'vue'
import type { AnchorProps } from 'antdv-next'
import { getCategoryAnchorId, getCategoryName } from '../helpers'
import { MYTHIC_SHOP_GROUP_ORDER } from '../constants'
import type { Item } from '../types'

/**
 * 锚点导航 composable
 * 管理左侧锚点导航和滚动定位
 */
// eslint-disable-next-line import/prefer-default-export
export function useAnchorNavigation(filteredGroupedProducts: { value: Record<string, Item[]> }) {
    const targetOffset = ref<number>(20)

    // 锚点数据
    const anchorItems = computed<AnchorProps['items']>(() => {
        if (!filteredGroupedProducts.value) return []

        // 按预设顺序生成锚点
        const ordered = MYTHIC_SHOP_GROUP_ORDER.filter(
            (key) => filteredGroupedProducts.value[key]
        ).map((key) => ({
            key: getCategoryAnchorId(key),
            href: `#${getCategoryAnchorId(key)}`,
            title: getCategoryName(key)
        }))

        // 添加不在预设顺序中的分组
        const remaining = Object.keys(filteredGroupedProducts.value)
            .filter((key) => !(MYTHIC_SHOP_GROUP_ORDER as readonly string[]).includes(key))
            .map((key) => ({
                key,
                href: `#${getCategoryAnchorId(key)}`,
                title: getCategoryName(key)
            }))

        return [...ordered, ...remaining]
    })

    // 滚动到指定锚点
    const scrollToAnchor = (hash: string) => {
        const target = document.querySelector(hash)
        if (!target) return

        const targetTop = target.getBoundingClientRect().top + window.pageYOffset
        window.scrollTo({ top: targetTop - 20, behavior: 'smooth' })
    }

    // 处理 URL 中的锚点
    const handleAnchorFromUrl = () => {
        const { hash } = window.location
        if (hash) {
            setTimeout(() => scrollToAnchor(hash), 500)
        }
    }

    return {
        targetOffset,
        anchorItems,
        scrollToAnchor,
        handleAnchorFromUrl
    }
}
