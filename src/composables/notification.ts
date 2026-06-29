import { readonly, reactive } from 'vue'

export type NotificationTone = 'info' | 'success' | 'warning' | 'error'

export type NotificationOptions = {
  title?: string
  message: string
  tone?: NotificationTone
  duration?: number
}

export type NotificationItem = {
  id: number
  title?: string
  message: string
  tone: NotificationTone
  duration: number
}

const DEFAULT_DURATION = 4500

const items = reactive<NotificationItem[]>([])
const timers = new Map<number, number>()

let nextId = 1

function close(id: number) {
  const index = items.findIndex((item) => item.id === id)

  if (index !== -1) {
    items.splice(index, 1)
  }

  const timer = timers.get(id)

  if (timer) {
    window.clearTimeout(timer)
    timers.delete(id)
  }
}

function notify(options: string | NotificationOptions) {
  const payload: NotificationOptions = typeof options === 'string' ? { message: options } : options
  const item: NotificationItem = {
    id: nextId,
    title: payload.title,
    message: payload.message,
    tone: payload.tone || 'info',
    duration: payload.duration ?? DEFAULT_DURATION,
  }

  nextId += 1
  items.push(item)

  if (item.duration > 0 && typeof window !== 'undefined') {
    timers.set(
      item.id,
      window.setTimeout(() => {
        close(item.id)
      }, item.duration),
    )
  }

  return item.id
}

function clear() {
  items.splice(0)

  for (const timer of timers.values()) {
    window.clearTimeout(timer)
  }

  timers.clear()
}

const api = {
  items: readonly(items),
  notify,
  close,
  clear,
}

export function useNotification() {
  return api
}

export { notify }
