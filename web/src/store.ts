import { useSyncExternalStore } from 'react'

/** A value outside of the components. Those that read it with `use` render again when it changes. */
export function createStore<T>(value: T) {
  const listeners = new Set<() => void>()
  const get = () => value
  const subscribe = (listener: () => void) => {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  }
  return {
    get,
    set(next: T) {
      value = next
      listeners.forEach(listener => listener())
    },
    use: () => useSyncExternalStore(subscribe, get),
  }
}
