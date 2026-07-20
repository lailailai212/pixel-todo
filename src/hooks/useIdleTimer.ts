import { useEffect, useRef } from 'react'

/** Resettable idle timer. Calls onIdle after `timeoutMs` without activity. */
export function useIdleTimer(
  active: boolean,
  timeoutMs: number,
  onIdle: () => void,
) {
  const timerRef = useRef<number | null>(null)
  const onIdleRef = useRef(onIdle)
  onIdleRef.current = onIdle

  const clear = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }

  const bump = () => {
    if (!active) return
    clear()
    timerRef.current = window.setTimeout(() => {
      onIdleRef.current()
    }, timeoutMs)
  }

  useEffect(() => {
    if (!active) {
      clear()
      return
    }
    bump()
    return clear
  }, [active, timeoutMs])

  return { bump, clear }
}
