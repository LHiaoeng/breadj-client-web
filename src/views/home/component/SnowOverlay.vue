<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useSystemStore } from '@/store/modules/SystemStore'

interface Snowflake {
    x: number
    y: number
    vx: number
    vy: number
    depth: number
    baseRadius: number
    baseSpeedY: number
    swayAmp: number
    swaySpeed: number
    phase: number
    baseAlpha: number
    twinkleSpeed: number
}

interface SnowPile {
    bins: Float32Array
    width: number
    binSize: number
    maxHeight: number
}

interface BurstParticle {
    x: number
    y: number
    vx: number
    vy: number
    radius: number
    alpha: number
    life: number
    maxLife: number
}

const MOBILE_BREAKPOINT = 767
const MOBILE_DENSITY_RATIO = 0.55
const MIN_FLAKES = 12
const POINTER_RADIUS = 110
const POINTER_FORCE = 95
const SPRITE_SIZE = 32

const PILE_BIN_SIZE = 4
const MIN_PILE_BINS = 24
const MAX_PILE_BINS = 240
const MAX_BURST_PARTICLES = 64
const BRUSH_RADIUS = 28
const DOM_REFRESH_INTERVAL_MS = 400
const SEARCH_CORNER_INSET = 6
const DEPOSIT_KERNEL = [0.18, 0.55, 1, 0.55, 0.18] as const

const systemStore = useSystemStore()
const snowConfig = computed(() => systemStore.getSnowEffect)

const canvasRef = ref<HTMLCanvasElement | null>(null)

let rafId: number | null = null
let ctx: CanvasRenderingContext2D | null = null
let spriteCanvas: HTMLCanvasElement | null = null
let width = 0
let height = 0
let flakes: Snowflake[] = []
let burstParticles: BurstParticle[] = []
let lastTimestamp = 0
let lastDomRefresh = 0
let reducedMotionQuery: MediaQueryList | null = null
let isReducedMotion = false

let searchTopPile: SnowPile | null = null
const relaxScratch = new Float32Array(MAX_PILE_BINS)

let cachedSearchBoxEl: HTMLElement | null = null

const pointer = {
    x: -9999,
    y: -9999,
    active: false
}

const edgeEnvelope = (t: number): number => {
    if (t <= 0 || t >= 1) return 0
    return Math.sin(Math.PI * t) ** 0.65
}

const createSnowPile = (
    targetWidth: number,
    maxHeight: number,
    initialRatio: number,
    seedPhase: number
): SnowPile => {
    const binCount = Math.min(
        MAX_PILE_BINS,
        Math.max(MIN_PILE_BINS, Math.round(targetWidth / PILE_BIN_SIZE))
    )
    const binSize = targetWidth / (binCount - 1)
    const bins = new Float32Array(binCount)

    for (let i = 1; i < binCount - 1; i += 1) {
        const t = i / (binCount - 1)
        const wave =
            0.62 +
            0.24 * Math.sin(t * Math.PI * 3.2 + seedPhase) +
            0.14 * Math.cos(t * Math.PI * 6.7 - seedPhase * 1.3)
        bins[i] = maxHeight * initialRatio * wave * edgeEnvelope(t)
    }

    return {
        bins,
        width: targetWidth,
        binSize,
        maxHeight
    }
}

const ensurePileWidth = (
    pile: SnowPile | null,
    targetWidth: number,
    maxHeight: number,
    initialRatio: number,
    seedPhase: number
): SnowPile => {
    if (!pile) {
        return createSnowPile(targetWidth, maxHeight, initialRatio, seedPhase)
    }

    const target = pile
    target.maxHeight = maxHeight

    if (Math.abs(target.width - targetWidth) > 8) {
        const nextCount = Math.min(
            MAX_PILE_BINS,
            Math.max(MIN_PILE_BINS, Math.round(targetWidth / PILE_BIN_SIZE))
        )
        const nextBins = new Float32Array(nextCount)
        const oldCount = target.bins.length

        for (let i = 1; i < nextCount - 1; i += 1) {
            const t = i / (nextCount - 1)
            const oldPos = t * (oldCount - 1)
            const lo = Math.floor(oldPos)
            const hi = Math.min(oldCount - 1, lo + 1)
            const frac = oldPos - lo
            const sampled = target.bins[lo] * (1 - frac) + target.bins[hi] * frac
            nextBins[i] = Math.min(maxHeight, sampled) * (0.25 + 0.75 * edgeEnvelope(t))
        }

        target.bins = nextBins
        target.width = targetWidth
        target.binSize = targetWidth / (nextCount - 1)
    }

    return target
}

const depositSnow = (
    pile: SnowPile,
    localX: number,
    amount: number,
    maxHeight: number,
    windBias: number
) => {
    const { bins, binSize } = pile
    const count = bins.length
    const centerIdx = Math.round((localX + windBias * 2.5) / binSize)

    for (let k = -2; k <= 2; k += 1) {
        const idx = centerIdx + k
        if (idx > 0 && idx < count - 1) {
            const t = idx / (count - 1)
            const env = edgeEnvelope(t)
            const cap = maxHeight * (0.25 + 0.75 * env)
            const weight = DEPOSIT_KERNEL[k + 2]
            bins[idx] = Math.min(cap, bins[idx] + amount * weight * env)
        }
    }
}

const relaxPile = (pile: SnowPile, dt: number, wind: number) => {
    const { bins, maxHeight } = pile
    const count = bins.length
    for (let i = 0; i < count; i += 1) {
        relaxScratch[i] = bins[i]
    }

    const diffuseAlpha = Math.min(0.2, dt * 1.8)
    const windShift = Math.max(-0.22, Math.min(0.22, wind * 0.1))
    const leftWeight = 0.5 + windShift
    const rightWeight = 0.5 - windShift
    const settleThreshold = maxHeight * 0.8

    for (let i = 1; i < count - 1; i += 1) {
        const neighbor = relaxScratch[i - 1] * leftWeight + relaxScratch[i + 1] * rightWeight
        let nextVal = relaxScratch[i] + (neighbor - relaxScratch[i]) * diffuseAlpha
        if (nextVal > settleThreshold) {
            nextVal -= (nextVal - maxHeight * 0.78) * dt * 0.25
        }
        bins[i] = Math.max(0, Math.min(maxHeight, nextVal))
    }

    bins[0] = 0
    bins[count - 1] = 0
}

const brushPile = (
    pile: SnowPile,
    left: number,
    baseY: number,
    pointerX: number,
    pointerY: number
) => {
    if (pointerX < left - BRUSH_RADIUS || pointerX > left + pile.width + BRUSH_RADIUS) return
    const approxCenterY = baseY - pile.maxHeight * 0.45
    if (Math.abs(pointerY - approxCenterY) > BRUSH_RADIUS + 8) return

    const { bins, binSize } = pile
    const count = bins.length
    const startIdx = Math.max(1, Math.floor((pointerX - BRUSH_RADIUS - left) / binSize))
    const endIdx = Math.min(count - 2, Math.ceil((pointerX + BRUSH_RADIUS - left) / binSize))

    for (let i = startIdx; i <= endIdx; i += 1) {
        const h = bins[i]
        if (h > 0.5) {
            const bx = left + i * binSize
            const by = baseY - h * 0.5
            const dx = bx - pointerX
            const dy = by - pointerY
            const dist = Math.sqrt(dx * dx + dy * dy)
            if (dist < BRUSH_RADIUS) {
                const factor = 1 - dist / BRUSH_RADIUS
                const removed = h * factor * 0.42
                bins[i] = Math.max(0, h - removed)

                if (
                    removed > 0.32 &&
                    burstParticles.length < MAX_BURST_PARTICLES &&
                    Math.random() < 0.45
                ) {
                    burstParticles.push({
                        x: bx,
                        y: by,
                        vx:
                            (dx / (dist + 1)) * (25 + Math.random() * 45) +
                            (Math.random() - 0.5) * 40,
                        vy: -28 - Math.random() * 52,
                        radius: 1.1 + Math.random() * 1.6,
                        alpha: 0.7 + Math.random() * 0.3,
                        life: 0,
                        maxLife: 0.45 + Math.random() * 0.35
                    })
                }
            }
        }
    }
}

const drawSnowPile = (
    context: CanvasRenderingContext2D,
    pile: SnowPile,
    left: number,
    baseY: number,
    alpha: number
) => {
    const { bins, binSize, maxHeight } = pile
    const count = bins.length
    let peak = 0
    for (let i = 1; i < count - 1; i += 1) {
        if (bins[i] > peak) peak = bins[i]
    }
    if (peak < 0.35 || alpha <= 0.01) return

    const anchorY = baseY + 1.5

    context.save()
    context.globalAlpha = alpha

    context.beginPath()
    context.moveTo(left, anchorY)
    for (let i = 0; i < count - 1; i += 1) {
        const x1 = left + i * binSize
        const y1 = baseY - bins[i]
        const x2 = left + (i + 1) * binSize
        const y2 = baseY - bins[i + 1]
        context.quadraticCurveTo(x1, y1, (x1 + x2) * 0.5, (y1 + y2) * 0.5)
    }
    context.lineTo(left + pile.width, anchorY)
    context.closePath()

    const gradient = context.createLinearGradient(
        0,
        baseY - Math.max(peak, maxHeight * 0.4),
        0,
        anchorY
    )
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.97)')
    gradient.addColorStop(0.62, 'rgba(244, 249, 255, 0.94)')
    gradient.addColorStop(1, 'rgba(226, 239, 255, 0.88)')

    context.shadowColor = 'rgba(15, 23, 42, 0.16)'
    context.shadowBlur = 4
    context.shadowOffsetX = 0
    context.shadowOffsetY = 1.5
    context.fillStyle = gradient
    context.fill()

    context.shadowColor = 'transparent'
    context.shadowBlur = 0
    context.shadowOffsetY = 0

    context.beginPath()
    context.moveTo(left + binSize, baseY - bins[1])
    for (let i = 1; i < count - 2; i += 1) {
        const x1 = left + i * binSize
        const y1 = baseY - bins[i]
        const x2 = left + (i + 1) * binSize
        const y2 = baseY - bins[i + 1]
        context.quadraticCurveTo(x1, y1, (x1 + x2) * 0.5, (y1 + y2) * 0.5)
    }
    context.strokeStyle = 'rgba(255, 255, 255, 0.9)'
    context.lineWidth = 1
    context.stroke()

    context.restore()
}

const refreshDomTargets = (timestamp: number) => {
    const needRefresh =
        timestamp - lastDomRefresh >= DOM_REFRESH_INTERVAL_MS ||
        (cachedSearchBoxEl !== null && !cachedSearchBoxEl.isConnected) ||
        cachedSearchBoxEl === null

    if (!needRefresh) return
    lastDomRefresh = timestamp

    cachedSearchBoxEl = document.querySelector<HTMLElement>('.searchBox')
}

const resetPiles = () => {
    searchTopPile = null
    burstParticles = []
    cachedSearchBoxEl = null
    lastDomRefresh = 0
}

const getSpriteCanvas = (): HTMLCanvasElement => {
    if (spriteCanvas) return spriteCanvas
    const offscreen = document.createElement('canvas')
    offscreen.width = SPRITE_SIZE
    offscreen.height = SPRITE_SIZE
    const offCtx = offscreen.getContext('2d')
    if (offCtx) {
        const half = SPRITE_SIZE / 2
        const gradient = offCtx.createRadialGradient(half, half, 0, half, half, half)
        gradient.addColorStop(0, 'rgba(255, 255, 255, 1)')
        gradient.addColorStop(0.4, 'rgba(255, 255, 255, 0.65)')
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)')
        offCtx.fillStyle = gradient
        offCtx.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE)
    }
    spriteCanvas = offscreen
    return offscreen
}

const createFlake = (canvasWidth: number, canvasHeight: number, randomY: boolean): Snowflake => {
    const depth = Math.random()
    return {
        x: Math.random() * canvasWidth,
        y: randomY ? Math.random() * canvasHeight : -8 - Math.random() * 24,
        vx: 0,
        vy: 0,
        depth,
        baseRadius: 1.1 + depth * 2.1,
        baseSpeedY: 18 + depth * 42,
        swayAmp: 8 + depth * 18,
        swaySpeed: 0.65 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        baseAlpha: 0.35 + depth * 0.55,
        twinkleSpeed: 1.0 + Math.random() * 1.4
    }
}

const getTargetFlakeCount = (): number => {
    const base = snowConfig.value.density
    const isMobile = window.innerWidth <= MOBILE_BREAKPOINT
    return Math.max(MIN_FLAKES, Math.round(isMobile ? base * MOBILE_DENSITY_RATIO : base))
}

const reconcileFlakeCount = () => {
    if (width <= 0 || height <= 0) return
    const targetCount = getTargetFlakeCount()
    if (flakes.length < targetCount) {
        while (flakes.length < targetCount) {
            flakes.push(createFlake(width, height, true))
        }
    } else if (flakes.length > targetCount) {
        flakes = flakes.slice(0, targetCount)
    }
}

const syncCanvasSize = () => {
    const canvas = canvasRef.value
    if (!canvas) return

    const nextWidth = window.innerWidth
    const nextHeight = window.innerHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    width = nextWidth
    height = nextHeight
    canvas.width = Math.round(nextWidth * dpr)
    canvas.height = Math.round(nextHeight * dpr)

    ctx = canvas.getContext('2d')
    if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    reconcileFlakeCount()
}

const stopLoop = () => {
    if (rafId !== null) {
        window.cancelAnimationFrame(rafId)
        rafId = null
    }
}

const renderFrame = (timestamp: number) => {
    if (!ctx || isReducedMotion || !snowConfig.value.enabled) {
        stopLoop()
        return
    }

    const dt = lastTimestamp ? Math.min((timestamp - lastTimestamp) / 1000, 0.05) : 0.016
    lastTimestamp = timestamp
    const timeSec = timestamp / 1000

    const cfg = snowConfig.value
    const sprite = getSpriteCanvas()
    const damp = Math.exp(-3.5 * dt)
    const pileAlpha = Math.min(1, cfg.opacity * 1.05)

    refreshDomTargets(timestamp)

    const searchBoxRect =
        cachedSearchBoxEl && cachedSearchBoxEl.isConnected
            ? cachedSearchBoxEl.getBoundingClientRect()
            : null

    const hasSearchBox =
        searchBoxRect !== null && searchBoxRect.width > 40 && searchBoxRect.height > 0
    const searchLeft = hasSearchBox ? searchBoxRect.left + SEARCH_CORNER_INSET : 0
    const searchWidth = hasSearchBox ? searchBoxRect.width - SEARCH_CORNER_INSET * 2 : 0
    const searchTopMaxH = Math.min(14, 9.5 + cfg.size * 2.6)

    if (hasSearchBox && searchWidth > 24) {
        searchTopPile = ensurePileWidth(searchTopPile, searchWidth, searchTopMaxH, 0.45, 0.8)
        relaxPile(searchTopPile, dt, cfg.wind)

        if (cfg.interactive && pointer.active) {
            brushPile(searchTopPile, searchLeft, searchBoxRect.top, pointer.x, pointer.y)
        }
    }

    ctx.clearRect(0, 0, width, height)

    if (hasSearchBox && searchTopPile) {
        drawSnowPile(ctx, searchTopPile, searchLeft, searchBoxRect.top, pileAlpha)
    }

    ctx.shadowColor = 'transparent'
    ctx.shadowBlur = 0
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 0

    for (let i = 0; i < flakes.length; i += 1) {
        const flake = flakes[i]
        const prevY = flake.y
        const windDrift = cfg.wind * 38 * (0.45 + flake.depth * 0.75)

        if (cfg.interactive && pointer.active) {
            const dx = flake.x - pointer.x
            const dy = flake.y - pointer.y
            const distSq = dx * dx + dy * dy
            if (distSq > 1 && distSq < POINTER_RADIUS * POINTER_RADIUS) {
                const dist = Math.sqrt(distSq)
                const strength = (1 - dist / POINTER_RADIUS) * POINTER_FORCE * dt
                flake.vx += (dx / dist) * strength
                flake.vy += (dy / dist) * strength * 0.7
            }
        }

        flake.vx *= damp
        flake.vy *= damp

        flake.x += (windDrift + flake.vx) * dt
        flake.y += (flake.baseSpeedY * cfg.speed + flake.vy) * dt

        if (flake.x < -16) flake.x = width + 16
        else if (flake.x > width + 16) flake.x = -16

        const drawX = flake.x + Math.sin(timeSec * flake.swaySpeed + flake.phase) * flake.swayAmp
        const drawY = flake.y
        let caught = false

        if (hasSearchBox && searchTopPile) {
            const surfaceY = searchBoxRect.top
            if (
                prevY <= surfaceY + 2 &&
                drawY >= surfaceY - 2 &&
                drawX >= searchLeft &&
                drawX <= searchLeft + searchWidth &&
                Math.random() < 0.6
            ) {
                depositSnow(
                    searchTopPile,
                    drawX - searchLeft,
                    0.9 + flake.baseRadius * 0.55,
                    searchTopMaxH,
                    cfg.wind
                )
                caught = true
            }
        }

        if (caught || flake.y > height + 20) {
            flakes[i] = createFlake(width, height, false)
        } else {
            const twinkle = 0.82 + 0.18 * Math.sin(timeSec * flake.twinkleSpeed + flake.phase)
            const alpha = Math.min(1, flake.baseAlpha * cfg.opacity * twinkle)

            if (alpha > 0.01) {
                const radius = flake.baseRadius * cfg.size
                const drawSize = radius * 4.4
                ctx.globalAlpha = alpha
                ctx.drawImage(
                    sprite,
                    drawX - drawSize / 2,
                    drawY - drawSize / 2,
                    drawSize,
                    drawSize
                )
            }
        }
    }

    for (let i = burstParticles.length - 1; i >= 0; i -= 1) {
        const p = burstParticles[i]
        p.life += dt
        if (p.life >= p.maxLife) {
            burstParticles.splice(i, 1)
        } else {
            p.vy += 120 * dt
            p.vx *= damp
            p.x += (p.vx + cfg.wind * 20) * dt
            p.y += p.vy * dt

            const fade = 1 - p.life / p.maxLife
            const drawSize = p.radius * 4
            ctx.globalAlpha = Math.min(1, p.alpha * fade * pileAlpha)
            ctx.drawImage(sprite, p.x - drawSize / 2, p.y - drawSize / 2, drawSize, drawSize)
        }
    }

    ctx.globalAlpha = 1
    rafId = window.requestAnimationFrame(renderFrame)
}

const startLoop = () => {
    if (
        !snowConfig.value.enabled ||
        isReducedMotion ||
        document.visibilityState !== 'visible' ||
        rafId !== null
    ) {
        return
    }
    lastTimestamp = 0
    rafId = window.requestAnimationFrame(renderFrame)
}

const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
        startLoop()
    } else {
        stopLoop()
    }
}

const handlePointerMove = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return
    pointer.x = event.clientX
    pointer.y = event.clientY
    pointer.active = true
}

const handlePointerLeave = () => {
    pointer.active = false
}

const handleReducedMotionChange = (event: MediaQueryListEvent) => {
    isReducedMotion = event.matches
    if (isReducedMotion) {
        stopLoop()
        ctx?.clearRect(0, 0, width, height)
    } else {
        startLoop()
    }
}

watch(
    () => snowConfig.value.enabled,
    async (enabled) => {
        if (enabled) {
            await nextTick()
            syncCanvasSize()
            startLoop()
        } else {
            stopLoop()
            flakes = []
            resetPiles()
            ctx = null
        }
    }
)

watch(
    () => snowConfig.value.density,
    () => {
        if (snowConfig.value.enabled) {
            reconcileFlakeCount()
        }
    }
)

onMounted(() => {
    if (typeof window.matchMedia === 'function') {
        reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
        isReducedMotion = reducedMotionQuery.matches
        reducedMotionQuery.addEventListener?.('change', handleReducedMotionChange)
    }

    window.addEventListener('resize', syncCanvasSize, { passive: true })
    window.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', handlePointerLeave)
    window.addEventListener('blur', handlePointerLeave)
    document.addEventListener('visibilitychange', handleVisibilityChange)

    if (snowConfig.value.enabled) {
        syncCanvasSize()
        startLoop()
    }
})

onUnmounted(() => {
    stopLoop()
    resetPiles()
    window.removeEventListener('resize', syncCanvasSize)
    window.removeEventListener('pointermove', handlePointerMove)
    document.documentElement.removeEventListener('pointerleave', handlePointerLeave)
    window.removeEventListener('blur', handlePointerLeave)
    document.removeEventListener('visibilitychange', handleVisibilityChange)
    reducedMotionQuery?.removeEventListener?.('change', handleReducedMotionChange)
})
</script>

<template>
    <canvas v-if="snowConfig.enabled" ref="canvasRef" class="snow-overlay" aria-hidden="true" />
</template>

<style scoped lang="scss">
.snow-overlay {
    position: fixed;
    inset: 0;
    z-index: $searchBox-zIndex + 1;
    display: block;
    width: 100vw;
    height: 100vh;
    height: 100dvh;
    pointer-events: none;
}
</style>
