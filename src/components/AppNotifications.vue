<script setup lang="ts">
  import { AlertCircle, CheckCircle2, Info, TriangleAlert, X } from '@lucide/vue'
  import { useNotification, type NotificationTone } from '@/composables/notification'

  const notification = useNotification()

  const icons = {
    info: Info,
    success: CheckCircle2,
    warning: TriangleAlert,
    error: AlertCircle,
  }

  const tones: Record<NotificationTone, { card: string; icon: string; close: string }> = {
    info: {
      card: 'border-sky-100 bg-white',
      icon: 'bg-sky-50 text-sky-600',
      close: 'text-slate-400 hover:bg-slate-100 hover:text-slate-700',
    },
    success: {
      card: 'border-emerald-100 bg-white',
      icon: 'bg-emerald-50 text-emerald-600',
      close: 'text-slate-400 hover:bg-slate-100 hover:text-slate-700',
    },
    warning: {
      card: 'border-amber-100 bg-white',
      icon: 'bg-amber-50 text-amber-600',
      close: 'text-slate-400 hover:bg-slate-100 hover:text-slate-700',
    },
    error: {
      card: 'border-rose-100 bg-white',
      icon: 'bg-rose-50 text-rose-600',
      close: 'text-slate-400 hover:bg-rose-50 hover:text-rose-700',
    },
  }
</script>

<template>
  <Teleport to="body">
    <div class="pointer-events-none fixed right-4 top-20 z-[70] w-[calc(100vw-2rem)] max-w-sm sm:right-6">
      <TransitionGroup name="app-notification" tag="div" class="flex flex-col gap-3">
        <div
          v-for="item in notification.items"
          :key="item.id"
          class="pointer-events-auto grid grid-cols-[auto_1fr_auto] gap-3 rounded-lg border px-4 py-3 shadow-lg shadow-slate-950/10 ring-1 ring-slate-950/5"
          :class="tones[item.tone].card"
          role="status"
        >
          <div class="mt-0.5 flex h-8 w-8 items-center justify-center rounded-md" :class="tones[item.tone].icon">
            <component :is="icons[item.tone]" :size="18" stroke-width="2" />
          </div>

          <div class="min-w-0">
            <p v-if="item.title" class="truncate text-sm font-semibold text-slate-950">{{ item.title }}</p>
            <p class="break-words text-sm leading-5 text-slate-600" :class="item.title ? 'mt-0.5' : ''">
              {{ item.message }}
            </p>
          </div>

          <button type="button" class="-mr-1 flex h-7 w-7 items-center justify-center rounded-md transition" :class="tones[item.tone].close" aria-label="关闭通知" @click="notification.close(item.id)">
            <X :size="16" stroke-width="2" />
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
  .app-notification-enter-active,
  .app-notification-leave-active,
  .app-notification-move {
    transition:
      opacity 180ms ease,
      transform 180ms ease;
  }

  .app-notification-enter-from,
  .app-notification-leave-to {
    opacity: 0;
    transform: translateY(-0.5rem) scale(0.98);
  }
</style>
