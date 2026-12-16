import { useEffect } from 'react'

const GLIDE_MS = 120

/**
 * Glides the page to where the wheel asked for instead of jumping there.
 * Touch, keyboard, scrollbar and pinch-zoom keep their native behaviour.
 */
export function useSmoothWheel(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return
    let frame = 0
    let last = 0
    let target = 0
    let position = 0

    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }
    const tick = (now: number) => {
      // Something else scrolled the page since the last frame: let it win.
      if (Math.abs(window.scrollY - position) > 2) {
        frame = 0
        return
      }
      const elapsed = Math.min(64, now - last)
      last = now
      position += (target - position) * (1 - Math.exp(-elapsed / GLIDE_MS))
      const done = Math.abs(target - position) < 0.5
      if (done) position = target
      window.scrollTo({ top: position, behavior: 'instant' })
      frame = done ? 0 : requestAnimationFrame(tick)
    }
    const onWheel = (event: WheelEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      if (event.target instanceof Element && event.target.closest('.mq-menu')) return
      event.preventDefault()
      const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? window.innerHeight : 1
      if (!frame) {
        position = target = window.scrollY
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
      const limit = document.documentElement.scrollHeight - window.innerHeight
      target = Math.min(limit, Math.max(0, target + event.deltaY * unit))
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    // Any other way of moving the page takes over immediately.
    window.addEventListener('pointerdown', stop)
    window.addEventListener('keydown', stop)
    return () => {
      stop()
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('pointerdown', stop)
      window.removeEventListener('keydown', stop)
    }
  }, [enabled])
}
