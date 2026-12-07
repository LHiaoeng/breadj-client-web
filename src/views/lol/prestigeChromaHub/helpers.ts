import { h } from 'vue'
import type { VNode } from 'vue'
import type { MenuProps } from 'antdv-next'
import { EyeOutlined, LinkOutlined, SearchOutlined } from '@antdv-next/icons'
import IconFont from '@/components/common/IconFont'
import type { PrestigeChroma } from '@/types/lol/prestige-chroma.d'

const TAG_PALETTE = ['purple', 'gold', 'magenta', 'blue', 'cyan', 'geekblue', 'volcano'] as const

export const getChromaBigImageUrl = (instanceId: string): string =>
    `https://game.gtimg.cn/images/lol/act/a20230715chromahub/skin/site3-${instanceId}.jpg`

export const getCategoryTagColor = (cname?: string): string => {
    const label = (cname || '').trim()
    if (label.includes('炫金') || label.includes('神话')) return 'gold'
    if (label.includes('钻石')) return 'cyan'
    if (label.includes('生肖')) return 'volcano'
    if (label.includes('LPL') || label.includes('周年') || label.includes('限定')) {
        return 'magenta'
    }
    if (label === '臻彩' || label.includes('至臻')) return 'purple'

    let hash = 0
    for (let i = 0; i < label.length; i += 1) {
        hash = (hash * 31 + label.charCodeAt(i)) % TAG_PALETTE.length
    }
    return TAG_PALETTE[Math.abs(hash) % TAG_PALETTE.length]
}

export const formatReleaseDate = (item: PrestigeChroma): string => {
    const raw = (item.startDate || item.startTime || '').trim()
    if (!raw) return ''

    const sepMatch = raw.match(/(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/)
    const compactMatch = !sepMatch ? raw.match(/^(\d{4})(\d{2})(\d{2})/) : null
    const match = sepMatch || compactMatch
    if (!match) return ''

    const yearNum = Number(match[1])
    if (yearNum < 2010 || yearNum > 2100) return ''

    return `${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}`
}

interface ChromaActionHandlers {
    // eslint-disable-next-line no-unused-vars
    onPreview: (url: string) => void
    // eslint-disable-next-line no-unused-vars
    onFilterKeyword: (keyword: string) => void
    onAfterAction?: () => void
}

interface ChromaActionEntry {
    key: string
    label: string
    group: 'local' | 'external'
    icon: () => VNode
    run: () => void
}

export const buildChromaMenuProps = (
    item: PrestigeChroma,
    handlers: ChromaActionHandlers
): MenuProps => {
    const bigImageUrl = getChromaBigImageUrl(item.instanceId)
    const primarySkinLine = item.skinLines?.[0]
    const primaryUniverse = item.universes?.[0]
    const hasOfficialUrl = /^https?:\/\//i.test(item.jurl || '')

    const actions: ChromaActionEntry[] = [
        {
            key: 'preview',
            label: '查看高清原画',
            group: 'local',
            icon: () => h(EyeOutlined),
            run: () => handlers.onPreview(bigImageUrl)
        }
    ]

    if (item.heroName) {
        actions.push({
            key: 'filter-hero',
            label: `筛选同英雄：${item.heroName}`,
            group: 'local',
            icon: () => h(SearchOutlined),
            run: () => handlers.onFilterKeyword(item.heroName)
        })
    }

    if (primarySkinLine?.name) {
        actions.push({
            key: 'filter-series',
            label: `筛选同系列：${primarySkinLine.name}`,
            group: 'local',
            icon: () => h(SearchOutlined),
            run: () => handlers.onFilterKeyword(primarySkinLine.name)
        })
    } else if (primaryUniverse?.name) {
        actions.push({
            key: 'filter-universe',
            label: `筛选同宇宙：${primaryUniverse.name}`,
            group: 'local',
            icon: () => h(SearchOutlined),
            run: () => handlers.onFilterKeyword(primaryUniverse.name)
        })
    }

    actions.push(
        {
            key: 'bilibili-up',
            label: '在【@白礼白里白】空间搜索',
            group: 'external',
            icon: () => h(IconFont, { type: 'icon-bzhan' }),
            run: () =>
                window.open(
                    `https://space.bilibili.com/9385598/search?keyword=${encodeURIComponent(
                        item.itemName
                    )}`,
                    '_blank'
                )
        },
        {
            key: 'bilibili',
            label: '在 B 站搜索展示视频',
            group: 'external',
            icon: () => h(IconFont, { type: 'icon-bzhan' }),
            run: () =>
                window.open(
                    `https://search.bilibili.com/all?keyword=${encodeURIComponent(item.itemName)}`,
                    '_blank'
                )
        }
    )

    if (hasOfficialUrl) {
        actions.push({
            key: 'official',
            label: '打开官方介绍页',
            group: 'external',
            icon: () => h(LinkOutlined),
            run: () => window.open(item.jurl, '_blank')
        })
    }

    const localItems = actions
        .filter((action) => action.group === 'local')
        .map(({ key, icon, label }) => ({ key, icon, label }))
    const externalItems = actions
        .filter((action) => action.group === 'external')
        .map(({ key, icon, label }) => ({ key, icon, label }))

    return {
        items: [...localItems, { type: 'divider' }, ...externalItems],
        onClick: ({ key }) => {
            handlers.onAfterAction?.()
            const matched = actions.find((action) => action.key === String(key))
            matched?.run()
        }
    }
}
