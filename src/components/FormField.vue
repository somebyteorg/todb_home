<script setup lang="ts">
  import AppTooltip from '@/components/AppTooltip.vue'

  withDefaults(
    defineProps<{
      label: string
      hint?: string
      required?: boolean
    }>(),
    {
      required: false,
    },
  )
</script>

<template>
  <label class="grid gap-1.5">
    <span class="flex h-5 items-center gap-1.5 whitespace-nowrap text-xs font-semibold leading-5 text-slate-600 dark:text-slate-300">
      {{ label }}
      <span v-if="required" class="text-rose-500">*</span>
      <AppTooltip v-if="hint" :text="hint" side="right" />
    </span>
    <slot />
  </label>
</template>
