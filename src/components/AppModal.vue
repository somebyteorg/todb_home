<script lang="ts">
  const modalStack: symbol[] = []
</script>

<script setup lang="ts">
  import { computed, onBeforeUnmount, watch } from 'vue'
  import { X } from '@lucide/vue'

  const props = withDefaults(
    defineProps<{
      open: boolean
      title: string
      description?: string
      size?: 'md' | 'lg' | 'xl'
      height?: 'default' | 'tall'
    }>(),
    {
      description: '',
      size: 'md',
      height: 'default',
    },
  )

  const emit = defineEmits<{
    close: []
  }>()
  const modalId = Symbol('app-modal')

  const modalClass = computed(() => [
    'w-full overflow-hidden rounded-xl border border-slate-200 bg-white/96 shadow-2xl shadow-slate-950/15 backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/96 dark:shadow-black/40',
    props.height === 'tall' ? 'max-h-[92vh]' : 'max-h-[86vh]',
    props.size === 'md' ? 'max-w-2xl' : '',
    props.size === 'lg' ? 'max-w-4xl' : '',
    props.size === 'xl' ? 'max-w-6xl' : '',
  ])

  const contentClass = computed(() => [props.height === 'tall' ? 'max-h-[calc(92vh-72px)]' : 'max-h-[calc(86vh-72px)]', 'overflow-auto p-5'])

  function handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && props.open && modalStack[modalStack.length - 1] === modalId) {
      emit('close')
    }
  }

  function removeFromStack() {
    const index = modalStack.indexOf(modalId)

    if (index !== -1) {
      modalStack.splice(index, 1)
    }
  }

  watch(
    () => props.open,
    (open) => {
      if (open) {
        removeFromStack()
        modalStack.push(modalId)
        window.addEventListener('keydown', handleKeydown)
        return
      }

      removeFromStack()
      window.removeEventListener('keydown', handleKeydown)
    },
    { immediate: true },
  )

  onBeforeUnmount(() => {
    removeFromStack()
    window.removeEventListener('keydown', handleKeydown)
  })
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 px-4 backdrop-blur-sm">
      <div :class="modalClass">
        <header class="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 class="text-base font-semibold text-slate-950 dark:text-slate-50">{{ title }}</h2>
            <p v-if="description" class="mt-1 text-sm text-slate-500 dark:text-slate-400">{{ description }}</p>
          </div>
          <button
            type="button"
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="关闭"
            @click="$emit('close')"
          >
            <X :size="16" />
          </button>
        </header>
        <div :class="contentClass">
          <slot />
        </div>
      </div>
    </div>
  </Teleport>
</template>
