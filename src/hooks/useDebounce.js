/**
 * OPTIMIZATION: useDebounce
 * Delays expensive operations (like filtering 1000s of transactions)
 * until the user stops typing. Prevents re-render on every keystroke.
 */
import { useState, useEffect } from 'react'

export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debounced
}
