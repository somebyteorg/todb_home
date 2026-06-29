<script setup lang="ts">
  import { computed, ref } from 'vue'
  import AppTooltip from '@/components/AppTooltip.vue'

  const props = withDefaults(
    defineProps<{
      text: string | null | undefined
      lines?: number
      muted?: boolean
      side?: 'top' | 'right' | 'bottom' | 'left'
    }>(),
    {
      lines: 1,
      muted: false,
      side: 'bottom',
    },
  )

  const normalized = computed(() => String(props.text || '').trim())
  const textEl = ref<HTMLElement | null>(null)
  const isOverflowing = ref(false)
  const clampStyle = computed(() =>
    props.lines <= 1
      ? {}
      : {
          display: '-webkit-box',
          WebkitBoxOrient: 'vertical' as const,
          WebkitLineClamp: String(props.lines),
        },
  )

  function checkOverflow() {
    const el = textEl.value

    if (!el) {
      isOverflowing.value = false
      return
    }

    isOverflowing.value = props.lines <= 1 ? el.scrollWidth > el.clientWidth : el.scrollHeight > el.clientHeight
  }
</script>

<template>
  <AppTooltip v-if="normalized && isOverflowing" :side="side">
    <template #trigger>
      <span
        ref="textEl"
        class="block min-w-0 overflow-hidden text-sm leading-5"
        :class="[lines <= 1 ? 'truncate' : 'whitespace-pre-line', muted ? 'text-slate-500' : 'text-slate-700']"
        :style="clampStyle"
        @mouseenter="checkOverflow"
      >
        {{ normalized }}
      </span>
    </template>
    <span class="whitespace-pre-line">{{ normalized }}</span>
  </AppTooltip>
  <span
    v-else-if="normalized"
    ref="textEl"
    class="block min-w-0 overflow-hidden text-sm leading-5"
    :class="[lines <= 1 ? 'truncate' : 'whitespace-pre-line', muted ? 'text-slate-500' : 'text-slate-700']"
    :style="clampStyle"
    @mouseenter="checkOverflow"
  >
    {{ normalized }}
  </span>
</template>
