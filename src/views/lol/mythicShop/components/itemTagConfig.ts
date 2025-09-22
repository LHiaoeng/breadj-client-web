// 商品标签配置
export interface ItemTagConfig {
    text: string
    color: string
}

// 根据categoryType和isChromas字段定义标签配置
export const getItemTagConfig = (categoryType: string, isChromas?: string): ItemTagConfig[] => {
    const tags: ItemTagConfig[] = []

    // 根据categoryType确定基础标签
    switch (categoryType) {
        case 'CHAMPION_SKIN':
            // 如果是炫彩皮肤，只显示炫彩标签
            if (isChromas === '1') {
                tags.push({ text: '炫彩', color: '#ff6699' })
            } else {
                // 普通皮肤只显示皮肤标签
                tags.push({ text: '皮肤', color: '#ff9900' })
            }
            break
        case 'SUMMONER_ICON':
            tags.push({ text: '图标', color: '#52c41a' })
            break
        case 'WARD_SKIN':
            tags.push({ text: '守卫皮肤', color: '#722ed1' })
            break
        default:
            tags.push({ text: categoryType, color: '#1890ff' })
    }

    return tags
}
