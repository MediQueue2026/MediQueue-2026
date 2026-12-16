import { useEffect, useRef, useSyncExternalStore, type RefObject } from 'react'

/** Reduced motion, or a viewport too short to pin a scene in: show everything unpinned. */
const STILL_QUERY = '(prefers-reduced-motion: reduce), (max-height: 540px)'

function subscribe(onChange: () => void) {
  const media = window.matchMedia(STILL_QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

export function useStill() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(STILL_QUERY).matches)
}

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value))
export const lerp = (from: number, to: number, t: number) => from + (to - from) * t
/** Progress of `value` through [start, end], eased at both ends. */
export function ease(value: number, start = 0, end = 1) {
  const t = clamp((value - start) / (end - start))
  return t * t * (3 - 2 * t)
}

type Options = {
  still: boolean
  /** Progress drawn once when the scene is still. */
  stillAt?: number
  /** `pin`: 0–1 while the sticky stage is held. `pass`: 0–1 while the element crosses the viewport. */
  mode?: 'pin' | 'pass'
}

/**
 * Calls `draw` with a smoothed 0–1 scroll progress. Frames are requested only
 * while the value is still settling, so an idle page does no work.
 */
export function useScrollScene(
  ref: RefObject<HTMLElement | null>,
  draw: (progress: number) => void,
  { still, stillAt = 1, mode = 'pin' }: Options,
) {
  const drawRef = useRef(draw)
  useEffect(() => { drawRef.current = draw })

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (still) {
      const drawStill = () => drawRef.current(stillAt)
      drawStill()
      window.addEventListener('resize', drawStill)
      return () => window.removeEventListener('resize', drawStill)
    }

    let frame = 0
    let last = 0
    let current = -1

    const measure = () => {
      const rect = element.getBoundingClientRect()
      const view = window.innerHeight
      const progress = mode === 'pin'
        ? -rect.top / Math.max(1, rect.height - view)
        : (view - rect.top) / (view + rect.height)
      return { target: clamp(progress), visible: rect.bottom > -view * 0.5 && rect.top < view * 1.5 }
    }

    const tick = (now: number) => {
      frame = 0
      const { target, visible } = measure()
      const elapsed = last ? Math.min(64, now - last) : 16
      last = now
      const settled = current < 0 || !visible || Math.abs(target - current) < 0.0004
      const next = settled ? target : current + (target - current) * (1 - Math.exp(-elapsed / 100))
      if (next !== current) {
        current = next
        drawRef.current(current)
      }
      if (settled) last = 0
      else frame = requestAnimationFrame(tick)
    }
    const request = () => { if (!frame) frame = requestAnimationFrame(tick) }
    /* Layout depends on the viewport, so redraw even when the progress is unchanged. */
    const redraw = () => { current = -1; request() }

    request()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', redraw)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', redraw)
    }
  }, [ref, still, stillAt, mode])
}
