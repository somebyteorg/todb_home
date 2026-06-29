<script setup lang="ts">
  import { computed } from 'vue'
  // @ts-ignore @vueuse/core type resolution is noisy in this project setup.
  import { useClipboard } from '@vueuse/core'

  const props = defineProps<{
    prefix: string
    id: string | number | null | undefined
  }>()

  const code = computed(() => (props.id === undefined || props.id === null || props.id === '' ? '' : `${props.prefix}-${props.id}`))
  const { copy, copied, isSupported } = useClipboard({ source: code })

  function copyCode() {
    const selectedText = window.getSelection()?.toString() || ''

    if (selectedText && code.value.includes(selectedText)) {
      return
    }

    if (!code.value || !isSupported.value) {
      return
    }

    void copy(code.value)
  }
</script>

<template>
  <button
    type="button"
    class="inline-flex h-7 shrink-0 select-text items-center rounded-md border px-2.5 font-mono text-xs font-semibold leading-none transition"
    :class="
      copied
        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-200'
        : 'border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
    "
    :disabled="!code || !isSupported"
    :title="copied ? '已复制' : '点击复制'"
    @click.stop="copyCode"
  >
    {{ code }}
  </button>
</template>
