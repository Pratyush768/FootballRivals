import { useEffect, useRef, useState } from 'react'

// Animates a { home, away, events } match result minute-by-minute instead
// of dumping the final score on screen instantly. `events` must be
// objects like { minute, side } — this hook just controls *when* each one
// is revealed and keeps a running score in sync with the clock.
//
// msPerMinute controls pace: 90 minutes * 45ms ≈ 4s per match by default.
export function useLiveMatch(match, { msPerMinute = 45, onFinish } = {}) {
  const [minute, setMinute]     = useState(0)
  const [home, setHome]         = useState(0)
  const [away, setAway]         = useState(0)
  const [revealed, setRevealed] = useState([])
  const [finished, setFinished] = useState(false)
  const [justScored, setJustScored] = useState(null) // 'home' | 'away' | null — briefly true right after a goal, for a pulse animation

  const intervalRef = useRef(null)
  const onFinishRef  = useRef(onFinish)
  onFinishRef.current = onFinish

  useEffect(() => {
    clearInterval(intervalRef.current)
    setMinute(0); setHome(0); setAway(0); setRevealed([]); setFinished(false); setJustScored(null)

    if (!match) return undefined

    // Nothing to animate — call finish immediately so callers relying on
    // onFinish (e.g. to mark a round as "viewed") still get it.
    if (match.events.length === 0 && false) { /* keep 90-min clock even at 0-0 */ }

    let m = 0
    intervalRef.current = setInterval(() => {
      m += 1
      setMinute(m)

      const dueNow = match.events.filter(e => e.minute === m)
      if (dueNow.length) {
        setRevealed(prev => [...prev, ...dueNow])
        dueNow.forEach(e => {
          if (e.side === 'home') setHome(h => h + 1)
          else setAway(a => a + 1)
        })
        setJustScored(dueNow[dueNow.length - 1].side)
        setTimeout(() => setJustScored(null), 900)
      }

      if (m >= 90) {
        clearInterval(intervalRef.current)
        setFinished(true)
        onFinishRef.current?.()
      }
    }, msPerMinute)

    return () => clearInterval(intervalRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [match])

  function skip() {
    if (!match || finished) return
    clearInterval(intervalRef.current)
    setMinute(90)
    setRevealed(match.events)
    setHome(match.home)
    setAway(match.away)
    setJustScored(null)
    setFinished(true)
    onFinishRef.current?.()
  }

  return { minute, home, away, revealed, finished, justScored, skip }
}
