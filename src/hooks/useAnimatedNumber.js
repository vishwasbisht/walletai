/**
 * OPTIMIZATION: useAnimatedNumber
 * Uses requestAnimationFrame for smooth number animations.
 * Cancels animation on unmount to prevent memory leaks.
 */
import { useEffect, useRef, useState } from 'react'

export function useAnimatedNumber(target, duration = 700) {
  const [display, setDisplay] = useState(target)
  const prevRef  = useRef(target)
  const rafRef   = useRef(null)

  useEffect(() => {
    const start    = prevRef.current
    const end      = target
    const startTime = performance.now()

    // Cancel any in-progress animation
    if (rafRef.current) cancelAnimationFrame(rafRef.current)

    const tick = (now) => {
      const elapsed  = now - startTime
      const progress = Math.min(elapsed / duration, 1)
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(start + (end - start) * eased))
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        prevRef.current = end
      }
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current) }
  }, [target, duration])

  return display
}
