import { useEffect, useState } from 'react'

/**
 * Fetches `url` as JSON, then again `intervalMs` after each response arrives.
 * Waiting for the response before scheduling the next one means a slow
 * backend never piles up overlapping requests.
 */
export function usePolling<T>(url: string, intervalMs = 1000) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)

  useEffect(() => {
    const ctrl = new AbortController()
    let timer: ReturnType<typeof setTimeout> | undefined

    const tick = async () => {
      try {
        const res = await fetch(url, { signal: ctrl.signal })
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        setData((await res.json()) as T)
        setUpdatedAt(new Date())
        setError(null)
      } catch (e) {
        if (ctrl.signal.aborted) return
        setError(e instanceof Error ? e.message : String(e))
      }
      if (!ctrl.signal.aborted) timer = setTimeout(tick, intervalMs)
    }

    tick()
    return () => {
      ctrl.abort()
      clearTimeout(timer)
    }
  }, [url, intervalMs])

  return { data, error, updatedAt }
}
