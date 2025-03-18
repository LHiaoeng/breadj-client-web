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

//  颜色rgb格式转十六进制
export const rgbToHex = (r, g, b) =>
    `#${[r, g, b]
        .map((x) => {
            const hex = x.toString(16)
            return hex.length === 1 ? `0${hex}` : hex
        })
        .join('')}`
