import { useEffect, useRef } from 'react'

/**
 * Attach to any container ref. All children with class "reveal"
 * inside it will animate in when they enter the viewport.
 */
export function useScrollReveal(options = {}) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const targets = el.querySelectorAll('.reveal')
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, ...options }
    )
    targets.forEach(t => observer.observe(t))
    return () => observer.disconnect()
  }, [])

  return ref
}

/**
 * Count-up animation for stat numbers.
 * Returns a ref to attach to the element.
 */
export function useCountUp(end, duration = 1600) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return
        observer.unobserve(entry.target)

        let start = 0
        const step = end / (duration / 16)
        const timer = setInterval(() => {
          start = Math.min(start + step, end)
          if (el) el.textContent = Math.floor(start).toLocaleString()
          if (start >= end) clearInterval(timer)
        }, 16)
      })
    }, { threshold: 0.5 })

    observer.observe(el)
    return () => observer.disconnect()
  }, [end, duration])

  return ref
}
