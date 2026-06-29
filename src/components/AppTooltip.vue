<script setup lang="ts">
  import { computed } from 'vue'
  import { Info } from '@lucide/vue'

  const props = withDefaults(
    defineProps<{
      text?: string
      side?: 'top' | 'right' | 'bottom' | 'left'
    }>(),
    {
      text: '',
      side: 'top',
    },
  )

  const positionClass = computed(() => {
    if (props.side === 'right') {
      return 'left-full top-1/2 ml-2 -translate-y-1/2'
    }

    if (props.side === 'bottom') {
      return 'left-1/2 top-full mt-2 -translate-x-1/2'
    }

    if (props.side === 'left') {
      return 'right-full top-1/2 mr-2 -translate-y-1/2'
    }

    return 'bottom-full left-1/2 mb-2 -translate-x-1/2'
  })
</script>

<template>
  <span class="group/tooltip relative inline-flex shrink-0 items-center">
    <slot name="trigger">
      <button
        type="button"
        class="inline-flex h-5 w-5 items-center justify-center rounded text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-1"
        :aria-label="text || '提示'"
        @click.prevent.stop
      >
        <Info :size="14" />
      </button>
    </slot>
    <span
      v-if="text || $slots.default"
      class="pointer-events-none invisible absolute z-50 w-max max-w-[min(20rem,calc(100vw-2rem))] whitespace-normal break-words rounded-md bg-slate-950 px-2.5 py-1.5 text-left text-xs font-normal leading-5 text-white opacity-0 shadow-lg transition group-hover/tooltip:visible group-hover/tooltip:opacity-100 group-focus-within/tooltip:visible group-focus-within/tooltip:opacity-100"
      :class="positionClass"
      role="tooltip"
    >
      <slot>{{ text }}</slot>
    </span>
  </span>
</template>
