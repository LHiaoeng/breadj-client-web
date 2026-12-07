import { h, nextTick, ref } from 'vue'
import { message } from 'antdv-next'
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
const SCREENSHOT_MESSAGE_KEY = 'lcu-screenshot-loading'
const SCREENSHOT_MESSAGE_DURATION = {
    info: 2.5,
    success: 3,
    error: 4
} as const

const notifyScreenshotStatus = (
    type: keyof typeof SCREENSHOT_MESSAGE_DURATION,
    content: string
) => {
    message[type]({
        key: SCREENSHOT_MESSAGE_KEY,
        content,
        duration: SCREENSHOT_MESSAGE_DURATION[type]
    })
}

class ScreenshotCancelledError extends Error {
    constructor() {
        super('SCREENSHOT_CANCELLED')
        this.name = 'ScreenshotCancelledError'
    }
}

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

function waitForImages(
    container: HTMLElement,
    signal: AbortSignal,
    timeoutMs = 15000
): Promise<void> {
    if (signal.aborted) {
        return Promise.reject(new ScreenshotCancelledError())
    }

    const imgs = Array.from(container.querySelectorAll('img'))
    if (!imgs.length) return Promise.resolve()

    return new Promise<void>((resolve, reject) => {
        let settled = false
        let remaining = imgs.length
        const cleanups: Array<() => void> = []

        const cleanupAll = () => {
            cleanups.forEach((fn) => fn())
        }

        const finishResolve = () => {
            if (settled) return
            settled = true
            cleanupAll()
            resolve()
        }

        const finishReject = (err: Error) => {
            if (settled) return
            settled = true
            cleanupAll()
            reject(err)
        }

        const onAbort = () => {
            finishReject(new ScreenshotCancelledError())
        }
        signal.addEventListener('abort', onAbort, { once: true })
        cleanups.push(() => signal.removeEventListener('abort', onAbort))

        const timerId = window.setTimeout(() => {
            finishResolve()
        }, timeoutMs)
        cleanups.push(() => window.clearTimeout(timerId))

        const markOneDone = () => {
            remaining -= 1
            if (remaining <= 0) {
                finishResolve()
            }
        }

        imgs.forEach((img) => {
            let itemDone = false
            const doneOnce = () => {
                if (itemDone) return
                itemDone = true
                markOneDone()
            }

            const decodeAndDone = () => {
                if (typeof img.decode === 'function') {
                    img.decode().then(doneOnce).catch(doneOnce)
                } else {
                    doneOnce()
                }
            }

            if (img.complete && img.naturalWidth > 0) {
                decodeAndDone()
                return
            }

            let retryTimer: number | null = null
            let onError: () => void

            const onLoad = () => {
                img.removeEventListener('load', onLoad)
                img.removeEventListener('error', onError)
                decodeAndDone()
            }

            onError = () => {
                const failedSrc = img.src
                if (retryTimer !== null) {
                    window.clearTimeout(retryTimer)
                }
                // 给 Vue @error 回退切换备用图一个微任务窗口；若已切换新 URL 则继续等其加载
                retryTimer = window.setTimeout(() => {
                    if (signal.aborted) return
                    if (img.src !== failedSrc) {
                        if (img.complete && img.naturalWidth > 0) {
                            onLoad()
                        }
                        return
                    }
                    img.removeEventListener('load', onLoad)
                    img.removeEventListener('error', onError)
                    doneOnce()
                }, 50)
            }

            img.addEventListener('load', onLoad)
            img.addEventListener('error', onError)
            cleanups.push(() => {
                if (retryTimer !== null) window.clearTimeout(retryTimer)
                img.removeEventListener('load', onLoad)
                img.removeEventListener('error', onError)
            })
        })
    })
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
    const exportAction = ref<ScreenshotAction | null>(null)
    const exportSection = ref<ExportSectionPayload | null>(null)
    const exportCanvasEl = ref<HTMLElement | null>(null)

    let activeAbortController: AbortController | null = null
    let currentRunId = 0

    const setExportCanvasEl = (el: HTMLElement | null) => {
        exportCanvasEl.value = el
    }

    const cancelCapture = (silent = false) => {
        if (!exportingKey.value && !activeAbortController) return
        currentRunId += 1
        if (activeAbortController) {
            activeAbortController.abort()
            activeAbortController = null
        }
        exportingKey.value = ''
        exportAction.value = null
        exportSection.value = null
        if (silent) {
            message.destroy(SCREENSHOT_MESSAGE_KEY)
        } else {
            notifyScreenshotStatus('info', '已取消截图生成')
        }
    }

    const assertActive = (runId: number, signal: AbortSignal) => {
        if (signal.aborted || runId !== currentRunId) {
            throw new ScreenshotCancelledError()
        }
    }

    const captureSection = async (
        section: ExportSectionPayload,
        action: ScreenshotAction = 'copy'
    ) => {
        if (exportingKey.value) return

        currentRunId += 1
        const runId = currentRunId
        const controller = new AbortController()
        activeAbortController = controller
        const { signal } = controller

        exportingKey.value = section.groupKey
        exportAction.value = action
        exportSection.value = section

        message.open({
            key: SCREENSHOT_MESSAGE_KEY,
            type: 'loading',
            duration: 0,
            content: h('span', { style: 'display: inline-flex; align-items: center; gap: 10px;' }, [
                h('span', `正在生成「${section.label}」高清截图...`),
                h(
                    'a',
                    {
                        style: 'color: #c89b3c; font-weight: 600; cursor: pointer;',
                        onClick: (e: MouseEvent) => {
                            e.preventDefault()
                            e.stopPropagation()
                            cancelCapture()
                        }
                    },
                    '取消'
                )
            ])
        })

        try {
            await nextTick()
            await nextTick()
            assertActive(runId, signal)

            if (document.fonts?.ready) {
                await document.fonts.ready
                assertActive(runId, signal)
            }

            const targetEl = exportCanvasEl.value
            if (!targetEl) {
                throw new Error('导出画布未就绪')
            }

            await waitForImages(targetEl, signal, 15000)
            assertActive(runId, signal)

            // 等待一帧确保布局与字体渲染稳定
            await new Promise<void>((resolve) => {
                window.requestAnimationFrame(() => resolve())
            })
            assertActive(runId, signal)

            const blob = await domToBlob(targetEl, {
                scale: 2,
                type: 'image/png',
                backgroundColor: '#010a13',
                onCloneEachNode: (cloned) => {
                    if (!(cloned instanceof HTMLElement)) return
                    if (!cloned.hasAttribute('data-export-auto-size')) return
                    cloned.style.setProperty('width', 'auto')
                    cloned.style.setProperty('height', 'auto')
                    cloned.style.setProperty('inline-size', 'auto')
                    cloned.style.setProperty('block-size', 'auto')
                },
                fetch: {
                    requestInit: {
                        mode: 'cors',
                        cache: 'no-store',
                        referrerPolicy: 'no-referrer',
                        signal
                    }
                }
            })
            assertActive(runId, signal)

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
                        assertActive(runId, signal)
                        notifyScreenshotStatus(
                            'success',
                            `已复制「${section.label}」截图，可直接 Ctrl+V 粘贴`
                        )
                        return
                    } catch (clipErr) {
                        if (clipErr instanceof ScreenshotCancelledError) throw clipErr
                        // 剪贴板权限受限时自动降级为下载 PNG
                    }
                }

                assertActive(runId, signal)
                triggerDownload(blob, filename)
                notifyScreenshotStatus(
                    'success',
                    `浏览器限制剪贴板写入，已自动下载「${section.label}」截图`
                )
                return
            }

            assertActive(runId, signal)
            triggerDownload(blob, filename)
            notifyScreenshotStatus('success', `已下载「${section.label}」高清截图`)
        } catch (err) {
            if (
                err instanceof ScreenshotCancelledError ||
                signal.aborted ||
                runId !== currentRunId
            ) {
                return
            }
            // eslint-disable-next-line no-console
            console.error('导出分组截图失败', err)
            notifyScreenshotStatus('error', '生成截图失败，请检查图片跨域代理配置')
        } finally {
            if (runId === currentRunId) {
                activeAbortController = null
                exportingKey.value = ''
                exportAction.value = null
                exportSection.value = null
            }
        }
    }

    return {
        exportingKey,
        exportAction,
        exportSection,
        setExportCanvasEl,
        captureSection,
        cancelCapture
    }
}
