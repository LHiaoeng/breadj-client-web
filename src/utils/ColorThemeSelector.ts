/**
 * 颜色分析接口
 */
interface ColorAnalysis {
    hex: string
    rgb: RGB
    hsl: HSL
    luminance: number
    isWarm: boolean
    isDark: boolean
    isNeutral: boolean
    isVibrant: boolean
    score: number
}

/**
 * RGB颜色接口
 */
interface RGB {
    r: number
    g: number
    b: number
}

/**
 * HSL颜色接口
 */
interface HSL {
    h: number
    s: number
    l: number
}

/**
 * 主题颜色结果接口
 */
interface ThemeColor {
    color: string
    usage: string
    description: string
}

/**
 * 配色和谐性分析接口
 */
interface ColorHarmony {
    isComplementary: boolean
    isAnalogous: boolean
    isMonochromatic: boolean
    harmonyType: '互补色' | '类似色' | '单色系' | '自由搭配'
}

/**
 * 可访问性检查接口
 */
interface AccessibilityCheck {
    whiteContrast: {
        primary: number
        secondary: number
        accent: number
    }
    blackContrast: {
        primary: number
        secondary: number
        accent: number
    }
    wcagAA: {
        primary: boolean
        secondary: boolean
        accent: boolean
    }
    wcagAAA: {
        primary: boolean
        secondary: boolean
        accent: boolean
    }
}

/**
 * 主题颜色方案接口
 */
interface ThemeColorScheme {
    primary: ThemeColor
    secondary: ThemeColor
    accent: ThemeColor
    analysis: {
        colorHarmony: ColorHarmony
        accessibility: AccessibilityCheck
        suggestions: string[]
    }
}

/**
 * 简化的主题颜色接口
 */
interface SimpleThemeColors {
    primary: string
    secondary: string
    accent: string
}

/**
 * 网站主题颜色选择工具类
 * 基于60-30-10法则自动选择主题颜色
 */
class ColorThemeSelector {
    /**
     * 将十六进制颜色转换为RGB
     * @param hex - 十六进制颜色值 (#ffffff)
     * @returns RGB对象 {r, g, b}
     */
    static hexToRgb(hex: string): RGB | null {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
        return result
            ? {
                  r: parseInt(result[1], 16),
                  g: parseInt(result[2], 16),
                  b: parseInt(result[3], 16)
              }
            : null
    }

    /**
     * 将RGB转换为HSL
     * @param r - 红色值 (0-255)
     * @param g - 绿色值 (0-255)
     * @param b - 蓝色值 (0-255)
     * @returns HSL对象 {h, s, l}
     */
    static rgbToHsl(r: number, g: number, b: number): HSL {
        r /= 255
        g /= 255
        b /= 255

        const max = Math.max(r, g, b)
        const min = Math.min(r, g, b)
        let h: number
        let s: number
        const l = (max + min) / 2

        if (max === min) {
            h = s = 0 // 灰色
        } else {
            const d = max - min
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min)

            switch (max) {
                case r:
                    h = (g - b) / d + (g < b ? 6 : 0)
                    break
                case g:
                    h = (b - r) / d + 2
                    break
                case b:
                    h = (r - g) / d + 4
                    break
                default:
                    h = 0
            }
            h /= 6
        }

        return { h: h * 360, s: s * 100, l: l * 100 }
    }

    /**
     * 计算颜色的感知亮度
     * @param hex - 十六进制颜色值
     * @returns 亮度值 (0-255)
     */
    static getLuminance(hex: string): number {
        const rgb = this.hexToRgb(hex)
        if (!rgb) return 0

        // 使用感知亮度公式
        return 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b
    }

    /**
     * 计算两个颜色之间的对比度
     * @param color1 - 颜色1
     * @param color2 - 颜色2
     * @returns 对比度值
     */
    static getContrast(color1: string, color2: string): number {
        const lum1 = this.getLuminance(color1)
        const lum2 = this.getLuminance(color2)
        const brightest = Math.max(lum1, lum2)
        const darkest = Math.min(lum1, lum2)
        return (brightest + 0.05) / (darkest + 0.05)
    }

    /**
     * 判断颜色是否为暖色调
     * @param hex - 十六进制颜色值
     * @returns 是否为暖色调
     */
    static isWarmColor(hex: string): boolean {
        const rgb = this.hexToRgb(hex)
        if (!rgb) return false

        const hsl = this.rgbToHsl(rgb.r, rgb.g, rgb.b)
        // 暖色调：红色、橙色、黄色 (0-60度和300-360度)
        return (hsl.h >= 0 && hsl.h <= 60) || (hsl.h >= 300 && hsl.h <= 360)
    }

    /**
     * 分析颜色属性
     * @param hex - 十六进制颜色值
     * @returns 颜色分析结果
     */
    static analyzeColor(hex: string): ColorAnalysis | null {
        const rgb = this.hexToRgb(hex)
        if (!rgb) return null

        const hsl = this.rgbToHsl(rgb.r, rgb.g, rgb.b)
        const luminance = this.getLuminance(hex)
        const isWarm = this.isWarmColor(hex)

        return {
            hex,
            rgb,
            hsl,
            luminance,
            isWarm,
            isDark: luminance < 128,
            isNeutral: hsl.s < 20,
            isVibrant: hsl.s > 70,
            score: 0
        }
    }

    /**
     * 获取最适合的主题颜色 (简化版本)
     * @param hexColors - 十六进制颜色数组
     * @returns 最适合的三个颜色
     */
    static getBestColors(hexColors: string[]): SimpleThemeColors {
        const result = this.selectThemeColors(hexColors)
        return {
            primary: result.primary.color,
            secondary: result.secondary.color,
            accent: result.accent.color
        }
    }

    /**
     * 根据60-30-10法则选择主题颜色 (详细版本)
     * @param hexColors - 十六进制颜色数组
     * @returns 主题颜色方案
     */
    static selectThemeColors(hexColors: string[]): ThemeColorScheme {
        if (!Array.isArray(hexColors) || hexColors.length < 3) {
            throw new Error('至少需要提供3个颜色')
        }

        // 分析所有颜色
        const analyzedColors = hexColors
            .map((hex) => this.analyzeColor(hex))
            .filter((color): color is ColorAnalysis => color !== null)

        if (analyzedColors.length < 3) {
            throw new Error('有效颜色不足3个')
        }

        // 选择主色 (60%) - 选择中等亮度、饱和度适中的颜色
        const primaryCandidates = analyzedColors.map((color) => ({
            ...color,
            score: this.calculatePrimaryScore(color)
        }))
        const primary = primaryCandidates.sort((a, b) => b.score - a.score)[0]

        // 选择辅助色 (30%) - 选择与主色和谐的颜色
        const secondaryCandidates = analyzedColors
            .filter((color) => color.hex !== primary.hex)
            .map((color) => ({
                ...color,
                score: this.calculateSecondaryScore(color, primary)
            }))
        const secondary = secondaryCandidates.sort((a, b) => b.score - a.score)[0]

        // 选择强调色 (10%) - 选择高对比度、高饱和度的颜色
        const accentCandidates = analyzedColors
            .filter((color) => color.hex !== primary.hex && color.hex !== secondary.hex)
            .map((color) => ({
                ...color,
                score: this.calculateAccentScore(color, primary, secondary)
            }))
        const accent = accentCandidates.sort((a, b) => b.score - a.score)[0]

        return {
            primary: {
                color: primary.hex,
                usage: '60%',
                description: '主色调，用于大面积背景、主要内容区域'
            },
            secondary: {
                color: secondary.hex,
                usage: '30%',
                description: '辅助色，用于导航栏、侧边栏、卡片等'
            },
            accent: {
                color: accent.hex,
                usage: '10%',
                description: '强调色，用于按钮、链接、重要提示等'
            },
            analysis: {
                colorHarmony: this.analyzeColorHarmony(primary, secondary, accent),
                accessibility: this.checkAccessibility(primary, secondary, accent),
                suggestions: this.generateSuggestions(primary, secondary, accent)
            }
        }
    }

    /**
     * 计算主色分数
     * @param color - 颜色分析对象
     * @returns 分数
     */
    private static calculatePrimaryScore(color: ColorAnalysis): number {
        let score = 0

        // 偏好中等亮度
        const idealLuminance = 128
        const luminanceDiff = Math.abs(color.luminance - idealLuminance)
        score += Math.max(0, 50 - luminanceDiff * 0.5)

        // 偏好中等饱和度
        const idealSaturation = 50
        const saturationDiff = Math.abs(color.hsl.s - idealSaturation)
        score += Math.max(0, 30 - saturationDiff * 0.3)

        // 中性色或暖色调加分
        if (color.isNeutral || color.isWarm) {
            score += 20
        }

        return score
    }

    /**
     * 计算辅助色分数
     * @param color - 颜色分析对象
     * @param primary - 主色
     * @returns 分数
     */
    private static calculateSecondaryScore(color: ColorAnalysis, primary: ColorAnalysis): number {
        let score = 0

        // 与主色有适当对比度
        const contrast = this.getContrast(color.hex, primary.hex)
        if (contrast > 1.5 && contrast < 7) {
            score += 40
        }

        // 亮度差异适中
        const luminanceDiff = Math.abs(color.luminance - primary.luminance)
        if (luminanceDiff > 30 && luminanceDiff < 150) {
            score += 30
        }

        // 色相差异
        const hueDiff = Math.abs(color.hsl.h - primary.hsl.h)
        const normalizedHueDiff = Math.min(hueDiff, 360 - hueDiff)
        if (normalizedHueDiff > 30 && normalizedHueDiff < 180) {
            score += 20
        }

        return score
    }

    /**
     * 计算强调色分数
     * @param color - 颜色分析对象
     * @param primary - 主色
     * @param secondary - 辅助色
     * @returns 分数
     */
    private static calculateAccentScore(
        color: ColorAnalysis,
        primary: ColorAnalysis,
        secondary: ColorAnalysis
    ): number {
        let score = 0

        // 高饱和度加分
        if (color.hsl.s > 60) {
            score += 40
        }

        // 与主色高对比度
        const primaryContrast = this.getContrast(color.hex, primary.hex)
        if (primaryContrast > 4) {
            score += 30
        }

        // 与辅助色高对比度
        const secondaryContrast = this.getContrast(color.hex, secondary.hex)
        if (secondaryContrast > 3) {
            score += 20
        }

        // 鲜艳颜色加分
        if (color.isVibrant && !color.isDark) {
            score += 20
        }

        return score
    }

    /**
     * 分析颜色和谐性
     * @param primary - 主色
     * @param secondary - 辅助色
     * @param accent - 强调色
     * @returns 和谐性分析
     */
    private static analyzeColorHarmony(
        primary: ColorAnalysis,
        secondary: ColorAnalysis,
        accent: ColorAnalysis
    ): ColorHarmony {
        const colors = [primary, secondary, accent]

        // 检查是否为互补色方案
        const isComplementary = colors.some((color1, i) =>
            colors.slice(i + 1).some((color2) => {
                const hueDiff = Math.abs(color1.hsl.h - color2.hsl.h)
                return Math.abs(hueDiff - 180) < 30
            })
        )

        // 检查是否为类似色方案
        const isAnalogous = colors.every(
            (color, i) => i === 0 || Math.abs(color.hsl.h - colors[i - 1].hsl.h) < 60
        )

        // 检查是否为单色方案
        const isMonochromatic = colors.every(
            (color, i) => i === 0 || Math.abs(color.hsl.h - colors[0].hsl.h) < 30
        )

        const harmonyType: ColorHarmony['harmonyType'] = isComplementary
            ? '互补色'
            : isAnalogous
            ? '类似色'
            : isMonochromatic
            ? '单色系'
            : '自由搭配'

        return {
            isComplementary,
            isAnalogous,
            isMonochromatic,
            harmonyType
        }
    }

    /**
     * 检查可访问性
     * @param primary - 主色
     * @param secondary - 辅助色
     * @param accent - 强调色
     * @returns 可访问性检查结果
     */
    private static checkAccessibility(
        primary: ColorAnalysis,
        secondary: ColorAnalysis,
        accent: ColorAnalysis
    ): AccessibilityCheck {
        const whiteContrast = {
            primary: this.getContrast(primary.hex, '#ffffff'),
            secondary: this.getContrast(secondary.hex, '#ffffff'),
            accent: this.getContrast(accent.hex, '#ffffff')
        }

        const blackContrast = {
            primary: this.getContrast(primary.hex, '#000000'),
            secondary: this.getContrast(secondary.hex, '#000000'),
            accent: this.getContrast(accent.hex, '#000000')
        }

        return {
            whiteContrast,
            blackContrast,
            wcagAA: {
                primary: Math.max(whiteContrast.primary, blackContrast.primary) >= 4.5,
                secondary: Math.max(whiteContrast.secondary, blackContrast.secondary) >= 4.5,
                accent: Math.max(whiteContrast.accent, blackContrast.accent) >= 4.5
            },
            wcagAAA: {
                primary: Math.max(whiteContrast.primary, blackContrast.primary) >= 7,
                secondary: Math.max(whiteContrast.secondary, blackContrast.secondary) >= 7,
                accent: Math.max(whiteContrast.accent, blackContrast.accent) >= 7
            }
        }
    }

    /**
     * 生成使用建议
     * @param primary - 主色
     * @param secondary - 辅助色
     * @param accent - 强调色
     * @returns 建议列表
     */
    private static generateSuggestions(
        primary: ColorAnalysis,
        secondary: ColorAnalysis,
        accent: ColorAnalysis
    ): string[] {
        const suggestions: string[] = []

        if (primary.isDark && secondary.isDark) {
            suggestions.push('主色和辅助色都较暗，建议增加浅色背景以提高可读性')
        }

        if (accent.hsl.s < 50) {
            suggestions.push('强调色饱和度较低，可能不够突出，建议选择更鲜艳的颜色')
        }

        const primarySecondaryContrast = this.getContrast(primary.hex, secondary.hex)
        if (primarySecondaryContrast < 2) {
            suggestions.push('主色与辅助色对比度较低，可能影响视觉层次')
        }

        if (primary.isWarm && secondary.isWarm && accent.isWarm) {
            suggestions.push('所有颜色都为暖色调，考虑加入冷色调平衡')
        }

        return suggestions
    }
}

// // 使用示例
// const colors: string[] = ['#3498db', '#e74c3c', '#f39c12', '#2ecc71', '#9b59b6', '#34495e']
//
// try {
//     // 简化使用 - 直接获取最适合的颜色
//     const bestColors = ColorThemeSelector.getBestColors(colors)
//     console.log('🎨 最适合的主题颜色:')
//     console.log(`主色: ${bestColors.primary}`)
//     console.log(`辅助色: ${bestColors.secondary}`)
//     console.log(`强调色: ${bestColors.accent}`)
//
//     // 详细分析
//     const detailedTheme = ColorThemeSelector.selectThemeColors(colors)
//     console.log('\n📊 详细分析:')
//     console.log(`配色类型: ${detailedTheme.analysis.colorHarmony.harmonyType}`)
//     console.log('WCAG AA 兼容性:', detailedTheme.analysis.accessibility.wcagAA)
//
//     if (detailedTheme.analysis.suggestions.length > 0) {
//         console.log('\n💡 建议:')
//         detailedTheme.analysis.suggestions.forEach((suggestion) => console.log(`- ${suggestion}`))
//     }
// } catch (error) {
//     console.error('错误:', error instanceof Error ? error.message : '未知错误')
// }

// 导出工具类
export default ColorThemeSelector
export type { SimpleThemeColors, ThemeColorScheme, ColorAnalysis, RGB, HSL }
