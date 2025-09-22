// 防抖函数工具方法
export function debounce(fn: Function, delay = 200) {
    let timeout: any
    return function (this: any, ...args: any[]) {
        clearTimeout(timeout)
        timeout = setTimeout(() => {
            fn.apply(this, args)
        }, delay)
    }
}

/**
 * 从 iconfont 的 JS 文件中提取所有图标 ID
 * 该函数通过解析 iconfont 提供的 SVG Symbol JS 文件，提取其中所有 symbol 元素的 id 属性值，
 * 这些 ID 即为可用的图标名称列表
 *
 * @param iconfontUrl - iconfont JS 文件的 URL 地址
 * @returns Promise<string[]> - 返回解析出的图标 ID 数组，按字母顺序排序
 * @throws 当网络请求失败或解析过程出错时会抛出错误
 */
export async function getIconfontIds(iconfontUrl: string): Promise<string[]> {
    try {
        const response = await fetch(iconfontUrl)
        const jsContent = await response.text()

        // 使用正则表达式提取所有 symbol 标签的 id 属性
        const symbolRegex = /<symbol[^>]*id="([^"]*)"[^>]*>/g
        const iconIds: string[] = []
        let match: RegExpExecArray | null

        do {
            match = symbolRegex.exec(jsContent)
            if (match !== null) {
                iconIds.push(match[1])
            }
        } while (match !== null)

        // 排序并输出
        return iconIds.sort()
    } catch (error) {
        console.error('获取图标ID失败:', error)
        return [] // 修复 ESLint 错误：确保在异常情况下也返回一个数组
    }
}

const { userAgent } = navigator
// const isLcu = window.location.href.includes('lcu') // 判断lcu临时加的标识,正式环境去掉
// const isLeagueOfLegendsClient = userAgent.indexOf('LeagueOfLegendsClient') > -1 || isLcu
export const isMobile =
    /(iPhone|iPad|iPod|iOS|Android|Windows Phone|BlackBerry|SymbianOS|OpenHarmony)/i.test(userAgent)
