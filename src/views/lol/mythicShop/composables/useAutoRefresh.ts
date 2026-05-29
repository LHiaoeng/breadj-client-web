import { onUnmounted, ref } from 'vue'

/**
 * 倒计时更新 composable
 * 管理倒计时显示的定时更新（每分钟刷新一次）
 */
// eslint-disable-next-line import/prefer-default-export
export function useAutoRefresh(forceTimeUpdate: { value: boolean }) {
    const timeUpdateTimer = ref<number | null>(null)

    const clearTimeUpdateTimer = () => {
        if (timeUpdateTimer.value) {
            window.clearInterval(timeUpdateTimer.value)
            timeUpdateTimer.value = null
        }
    }

    // 设置倒计时更新定时器（每分钟整点触发）
    const setupTimeUpdateTimer = () => {
        clearTimeUpdateTimer()

        const now = new Date()
        const delayToNextMinute = (60 - now.getSeconds()) * 1000 - now.getMilliseconds()

        timeUpdateTimer.value = window.setTimeout(() => {
            // eslint-disable-next-line no-param-reassign
            forceTimeUpdate.value = !forceTimeUpdate.value
            timeUpdateTimer.value = window.setInterval(() => {
                // eslint-disable-next-line no-param-reassign
                forceTimeUpdate.value = !forceTimeUpdate.value
            }, 60000)
        }, delayToNextMinute)
    }

    onUnmounted(() => {
        clearTimeUpdateTimer()
    })

    return {
        setupTimeUpdateTimer
    }
}
