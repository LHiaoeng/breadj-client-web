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
