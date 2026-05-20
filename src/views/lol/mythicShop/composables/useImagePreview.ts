import { ref } from 'vue'
import type { ChromasVO } from '@/types/lol/chromas_vo.d'
import type { Item } from '../types'

/**
 * 图片预览 composable
 * 管理全屏图片预览状态
 */
// eslint-disable-next-line import/prefer-default-export
export function useImagePreview() {
    const visible = ref(false)
    const previewUrl = ref('')

    const show = (url?: string, item?: Item, chromasInfo?: ChromasVO) => {
        visible.value = true

        // 臻彩商品优先显示臻彩图片
        if (item?.isChromas === '1' && chromasInfo?.tencentChromas) {
            previewUrl.value = `https://game.gtimg.cn/images/lol/act/a20230715chromahub/skin/site3-${item.instanceId}.jpg`
            return
        }

        // 皮肤优先使用壁纸图片
        if (item?.wallpaperList?.length) {
            const wallpaper = item.wallpaperList.find((w) => w.type === 1)
            if (wallpaper?.url) {
                previewUrl.value = wallpaper.url
                return
            }
        }

        if (url) previewUrl.value = url
    }

    const hide = () => {
        visible.value = false
    }

    const setVisible = (val: boolean, url?: string, item?: Item) => {
        if (val) {
            show(url, item)
        } else {
            hide()
        }
    }

    return {
        visible,
        previewUrl,
        show,
        hide,
        setVisible
    }
}
