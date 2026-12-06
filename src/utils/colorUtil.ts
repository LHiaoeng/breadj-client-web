import ColorThief from 'colorthief'

const rgbToHex = (r, g, b) =>
    `#${[r, g, b]
        .map((x) => {
            const hex = x.toString(16)
            return hex.length === 1 ? `0${hex}` : hex
        })
        .join('')}`

/**
 * 计算十六进制颜色的色相值
 * @param hex 十六进制颜色值，例如 "#FF0000" 或 "FF0000"
 * @returns 色相值 (0-360度)
 */
const getHueFromHex = (hex: string): number => {
    // 移除可能存在的 # 符号
    const cleanedHex = hex.replace('#', '')

    // 将十六进制转换为 RGB 值
    const r = parseInt(cleanedHex.substring(0, 2), 16) / 255
    const g = parseInt(cleanedHex.substring(2, 4), 16) / 255
    const b = parseInt(cleanedHex.substring(4, 6), 16) / 255

    // 找到最大值、最小值和差值
    const max = Math.max(r, g, b)
    const min = Math.min(r, g, b)
    const delta = max - min

    let hue = 0

    if (delta === 0) {
        // 灰色，色相为0
        hue = 0
    } else if (max === r) {
        // 红色通道是最大值
        hue = ((g - b) / delta) % 6
    } else if (max === g) {
        // 绿色通道是最大值
        hue = (b - r) / delta + 2
    } else {
        // 蓝色通道是最大值
        hue = (r - g) / delta + 4
    }

    // 转换为角度
    hue = Math.round(hue * 60)

    // 确保结果在 0-360 范围内
    if (hue < 0) {
        hue += 360
    }

    return hue
}

/**
 * 根据色相值返回中文颜色名称
 * @param hue 色相值 (0-360度)
 * @returns 中文颜色名称
 */
const getChineseColorName = (hue: number): string => {
    // 确保色相值在有效范围内
    const normalizedHue = ((hue % 360) + 360) % 360

    // 根据色相值判断颜色名称
    if (normalizedHue >= 0 && normalizedHue < 15) return '红色'
    if (normalizedHue >= 15 && normalizedHue < 45) return '橙红色'
    if (normalizedHue >= 45 && normalizedHue < 75) return '黄色'
    if (normalizedHue >= 75 && normalizedHue < 105) return '黄绿色'
    if (normalizedHue >= 105 && normalizedHue < 135) return '绿色'
    if (normalizedHue >= 135 && normalizedHue < 165) return '蓝绿色'
    if (normalizedHue >= 165 && normalizedHue < 195) return '青色'
    if (normalizedHue >= 195 && normalizedHue < 225) return '天蓝色'
    if (normalizedHue >= 225 && normalizedHue < 255) return '蓝色'
    if (normalizedHue >= 255 && normalizedHue < 285) return '紫蓝色'
    if (normalizedHue >= 285 && normalizedHue < 315) return '紫色'
    if (normalizedHue >= 315 && normalizedHue < 345) return '紫红色'
    if (normalizedHue >= 345 && normalizedHue <= 360) return '红色'

    return '未知色'
}

const getImgColorPalette = async (imageURL: string): Promise<Set<string>> => {
    return new Promise((resolve, reject) => {
        const colorThief = new (ColorThief as any)()
        const img = new Image()
        img.crossOrigin = 'Anonymous'

        const addColorToSet = (color: [number, number, number] | null, colorSet: Set<string>) => {
            if (color && Array.isArray(color) && color.length === 3) {
                colorSet.add(rgbToHex(...color))
            }
        }

        img.addEventListener('load', () => {
            const colorSet = new Set<string>()
            try {
                const dominantColor = colorThief.getColor(img)
                addColorToSet(dominantColor, colorSet)

                const palette = colorThief.getPalette(img)
                if (Array.isArray(palette)) {
                    palette.forEach((color) => addColorToSet(color, colorSet))
                }
                resolve(colorSet)
            } catch (error) {
                reject(error)
            }
        })

        img.addEventListener('error', (err) => {
            reject(new Error(`图片加载失败: ${err.message}`))
        })

        img.src = `https://img02.sogoucdn.com/v2/thumb/retype_exclude_gif/ext/auto/q/95/crop/xy/ai/t/0/?appid=122&url=${encodeURIComponent(
            imageURL
        )}`
    })
}

export { rgbToHex, getImgColorPalette, getHueFromHex, getChineseColorName }
