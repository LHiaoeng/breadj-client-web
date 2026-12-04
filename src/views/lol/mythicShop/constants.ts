/**
 * 神话商店配置常量
 */

// 商品分组配置
export const MYTHIC_SHOP_GROUPS = {
    FEATURED: {
        key: 'MYTHIC_SHOPPE_FEATURED',
        name: '精选商品',
        anchorId: 'featured'
    },
    DAILY_ROTATION: {
        key: 'MYTHIC_SHOPPE_DAILY_ROTATION',
        name: '每日轮换',
        anchorId: 'daily'
    },
    WEEKLY_ROTATION: {
        key: 'MYTHIC_SHOPPE_WEEKLY_ROTATION',
        name: '每周轮换',
        anchorId: 'weekly'
    },
    BIWEEKLY_ROTATION: {
        key: 'MYTHIC_SHOPPE_BIWEEKLY_ROTATION',
        name: '每双周轮换',
        anchorId: 'biweekly'
    }
} as const

// 分组显示顺序（每日轮换在最上面）
export const MYTHIC_SHOP_GROUP_ORDER = [
    MYTHIC_SHOP_GROUPS.DAILY_ROTATION.key,
    MYTHIC_SHOP_GROUPS.FEATURED.key,
    MYTHIC_SHOP_GROUPS.WEEKLY_ROTATION.key,
    MYTHIC_SHOP_GROUPS.BIWEEKLY_ROTATION.key
]

// LOL 客户端视图分组顺序（精选 → 每双周 → 每周 → 每日）
export const LCU_MYTHIC_SHOP_GROUP_ORDER = [
    MYTHIC_SHOP_GROUPS.FEATURED.key,
    MYTHIC_SHOP_GROUPS.BIWEEKLY_ROTATION.key,
    MYTHIC_SHOP_GROUPS.WEEKLY_ROTATION.key,
    MYTHIC_SHOP_GROUPS.DAILY_ROTATION.key
]

// LOL 客户端视图分组短标题
export const LCU_GROUP_LABELS: Record<string, string> = {
    [MYTHIC_SHOP_GROUPS.FEATURED.key]: '精选',
    [MYTHIC_SHOP_GROUPS.BIWEEKLY_ROTATION.key]: '每双周',
    [MYTHIC_SHOP_GROUPS.WEEKLY_ROTATION.key]: '每周',
    [MYTHIC_SHOP_GROUPS.DAILY_ROTATION.key]: '每日'
}

// LOL 客户端视图静态资源常量
export const LCU_ASSETS = {
    backgroundUrl: 'https://oss.breadj.com/lol/backgrounds/sanctum-background.jpg',
    mythicIconUrl: 'https://oss.breadj.com/lol/currency/icons/mythic.svg',
    chromaIconUrl:
        'https://communitydragon.buguoguo.cn/latest/plugins/rcp-fe-lol-static-assets/global/default/images/icons/chroma-icon.png',
    chromaIconFallbackUrl:
        'https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-static-assets/global/default/images/icons/chroma-icon.png',
    unlockIconUrl:
        'https://communitydragon.buguoguo.cn/latest/plugins/rcp-fe-lol-static-assets/global/default/images/shoppefront/assets/default/unlock.svg',
    unlockIconFallbackUrl:
        'https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-static-assets/global/default/images/shoppefront/assets/default/unlock.svg'
} as const

// 商品类型排序顺序
export const CATEGORY_TYPE_SORT_ORDER = [
    'CHAMPION_SKIN',
    'CHROMAS',
    'WARD_SKIN',
    'SUMMONER_ICON',
    'EMOTE'
]
