import { createStore } from './store'

const toasts = createStore<{ id: number; ok: boolean; text: string }[]>([])
export const useToasts = toasts.use
let last = 0

export function toast(ok: boolean, text: string) {
  const id = ++last
  toasts.set([...toasts.get(), { id, ok, text }])
  setTimeout(() => toasts.set(toasts.get().filter(one => one.id !== id)), 5000)
}
