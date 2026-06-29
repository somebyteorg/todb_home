<script setup lang="ts">
  import { computed } from 'vue'
  import { Check, Copy } from '@lucide/vue'
  // @ts-ignore @vueuse/core type resolution is noisy in this project setup.
  import { useClipboard } from '@vueuse/core'

  const props = withDefaults(
    defineProps<{
      text: string | null | undefined
      label?: string
      copiedLabel?: string
      size?: 'sm' | 'md'
      variant?: 'solid' | 'ghost' | 'icon'
    }>(),
    {
      label: '复制',
      copiedLabel: '已复制',
      size: 'sm',
      variant: 'solid',
    },
  )

  const source = computed(() => props.text || '')
  const { copy, copied, isSupported } = useClipboard({ source })
  const classes = computed(() => [
    'inline-flex items-center justify-center gap-1.5 rounded transition',
    props.variant !== 'icon' && props.size === 'sm' ? 'h-7 px-2 text-xs' : '',
    props.variant !== 'icon' && props.size === 'md' ? 'h-9 px-3 text-sm' : '',
    props.variant === 'ghost' ? 'text-slate-500 hover:bg-slate-100 hover:text-slate-800' : '',
    props.variant === 'solid' ? 'bg-slate-950/75 text-white hover:bg-slate-950/90' : '',
    props.variant === 'icon' ? 'border border-slate-200 bg-white text-slate-600 shadow-sm hover:bg-slate-50 hover:text-slate-900' : '',
    !source.value || !isSupported.value ? 'cursor-not-allowed opacity-50' : '',
  ])

  function copyText() {
    if (!source.value || !isSupported.value) {
      return
    }

    void copy(source.value)
  }
</script>

<template>
  <button type="button" :class="classes" :disabled="!source || !isSupported" @pointerdown.stop @mousedown.stop @click.stop="copyText">
    <Check v-if="copied" :size="13" />
    <Copy v-else :size="13" />
    <span v-if="variant !== 'icon'">{{ copied ? copiedLabel : label }}</span>
  </button>
</template>
