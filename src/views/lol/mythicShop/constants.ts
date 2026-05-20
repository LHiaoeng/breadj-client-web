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

// 商品类型排序顺序
export const CATEGORY_TYPE_SORT_ORDER = [
    'CHAMPION_SKIN',
    'CHROMAS',
    'WARD_SKIN',
    'SUMMONER_ICON',
    'EMOTE'
]
