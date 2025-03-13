import { customRef } from 'vue'

function debounceRef<T>(initialValue: T, delay = 200) {
    let timeout: any
    let currentValue = initialValue // 使用局部变量
    return customRef<T>((track, trigger) => ({
        get() {
            track()
            return currentValue
        },
        set(newValue: T) {
            clearTimeout(timeout)
            timeout = setTimeout(() => {
                currentValue = newValue // 修改局部变量
                trigger()
            }, delay)
        }
    }))
}

export default debounceRef
