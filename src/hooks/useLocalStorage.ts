import { useCallback, useEffect, useRef } from 'react'
import { loadState, saveState } from '@/lib/storage'
import type { PersistedState } from '@/types/contact'

const DEBOUNCE_MS = 500

export function useAutoSave(state: PersistedState): void {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const save = useCallback((nextState: PersistedState) => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      saveState(nextState)
    }, DEBOUNCE_MS)
  }, [])

  useEffect(() => {
    save(state)

    return () => {
      if (timer.current) {
        clearTimeout(timer.current)
      }
    }
  }, [save, state])
}

export { loadState }
