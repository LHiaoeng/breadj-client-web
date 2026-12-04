import { nextTick, ref } from 'vue'
import { message } from 'ant-design-vue'
import dayjs from 'dayjs'
import { domToBlob } from 'modern-screenshot'
import type { LcuDisplayItem, LcuSectionKey } from './lcuHelpers'

export type ScreenshotAction = 'copy' | 'download'

export interface ExportSectionPayload {
    groupKey: string
    key: LcuSectionKey
    label: string
    timerText: string
    items: LcuDisplayItem[]
}

const GTIMG_HOST_RE = /^(?:https?:)?\/\/game\.gtimg\.cn\//i

/**
 * 仅在导出截图离屏画布中处理图片 URL：
 * 1. 腾讯图床 game.gtimg.cn 改写为同源反代 /proxy/gtimg/
 * 2. 其他已支持 CORS 的外链（如 communitydragon.breadj.com / oss.breadj.com）追加 ?cors=1，
 *    避免命中浏览器主页面非 crossorigin 缓存导致 CORS 校验失败而图片空白。
 */
export function toCorsSafeImageUrl(url: string): string {
    if (!url || url.startsWith('data:') || url.startsWith('blob:')) return url
    if (GTIMG_HOST_RE.test(url)) {
        return url.replace(GTIMG_HOST_RE, '/proxy/gtimg/')
    }
    const normalized = url.startsWith('//') ? `https:${url}` : url
    if (/^https?:\/\//i.test(normalized)) {
        const sep = normalized.includes('?') ? '&' : '?'
        return `${normalized}${sep}cors=1`
    }
    return url
}

function waitForImages(container: HTMLElement, timeoutMs = 8000): Promise<void> {
    const imgs = Array.from(container.querySelectorAll('img'))
    if (!imgs.length) return Promise.resolve()

    const tasks = imgs.map(
        (img) =>
            new Promise<void>((resolve) => {
                const finish = () => {
                    if (typeof img.decode === 'function') {
                        img.decode().then(resolve).catch(resolve)
                    } else {
                        resolve()
                    }
                }

                if (img.complete && img.naturalWidth > 0) {
                    finish()
                    return
                }

                let settled = false
                const safeResolve = () => {
                    if (settled) return
                    settled = true
                    resolve()
                }

                let onError: () => void
                const onLoad = () => {
                    img.removeEventListener('load', onLoad)
                    img.removeEventListener('error', onError)
                    finish()
                }

                onError = () => {
                    const failedSrc = img.src
                    // 给 Vue @error 回退切换备用图一个微任务窗口；若已切换新 URL 则继续等其加载
                    window.setTimeout(() => {
                        if (img.src !== failedSrc) {
                            if (img.complete && img.naturalWidth > 0) {
                                onLoad()
                            }
                            return
                        }
                        img.removeEventListener('load', onLoad)
                        img.removeEventListener('error', onError)
                        safeResolve()
                    }, 50)
                }

                img.addEventListener('load', onLoad)
                img.addEventListener('error', onError)
            })
    )

    const timeout = new Promise<void>((resolve) => {
        window.setTimeout(resolve, timeoutMs)
    })

    return Promise.race([Promise.all(tasks).then(() => undefined), timeout])
}

function triggerDownload(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function useSectionScreenshot() {
    const exportingKey = ref<string>('')
    const exportSection = ref<ExportSectionPayload | null>(null)
    const exportCanvasEl = ref<HTMLElement | null>(null)

    const setExportCanvasEl = (el: HTMLElement | null) => {
        exportCanvasEl.value = el
    }

    const captureSection = async (
        section: ExportSectionPayload,
        action: ScreenshotAction = 'copy'
    ) => {
        if (exportingKey.value) return
        exportingKey.value = section.groupKey
        exportSection.value = section

        const hideLoading = message.loading(`正在生成「${section.label}」高清截图...`, 0)
        try {
            await nextTick()
            await nextTick()
            if (document.fonts?.ready) {
                await document.fonts.ready
            }

            const targetEl = exportCanvasEl.value
            if (!targetEl) {
                throw new Error('导出画布未就绪')
            }

            await waitForImages(targetEl, 15000)
            // 等待一帧确保布局与字体渲染稳定
            await new Promise<void>((resolve) => {
                window.requestAnimationFrame(() => resolve())
            })

            const blob = await domToBlob(targetEl, {
                scale: 2,
                type: 'image/png',
                backgroundColor: '#010a13',
                fetch: {
                    requestInit: {
                        mode: 'cors',
                        cache: 'no-store',
                        referrerPolicy: 'no-referrer'
                    }
                }
            })

            if (!blob) {
                throw new Error('生成截图失败')
            }

            const filename = `神话商城-${section.label}-${dayjs().format('YYYYMMDD-HHmm')}.png`

            if (action === 'copy') {
                const canWriteClipboard =
                    typeof navigator !== 'undefined' &&
                    Boolean(navigator.clipboard?.write) &&
                    typeof ClipboardItem !== 'undefined'

                if (canWriteClipboard) {
                    try {
                        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
                        message.success(`已复制「${section.label}」截图，可直接 Ctrl+V 粘贴`)
                        return
                    } catch {
                        // 剪贴板权限受限时自动降级为下载 PNG
                    }
                }

                triggerDownload(blob, filename)
                message.success(`浏览器限制剪贴板写入，已自动下载「${section.label}」截图`)
                return
            }

            triggerDownload(blob, filename)
            message.success(`已下载「${section.label}」高清截图`)
        } catch (err) {
            // eslint-disable-next-line no-console
            console.error('导出分组截图失败', err)
            message.error('生成截图失败，请检查图片跨域代理配置')
        } finally {
            hideLoading()
            exportingKey.value = ''
            exportSection.value = null
        }
    }

    return {
        exportingKey,
        exportSection,
        setExportCanvasEl,
        captureSection
    }
}
