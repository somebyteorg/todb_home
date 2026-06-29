<script setup lang="ts">
  withDefaults(
    defineProps<{
      tone?: 'slate' | 'sky' | 'emerald' | 'amber' | 'rose'
    }>(),
    {
      tone: 'slate',
    },
  )
</script>

<template>
  <span
    class="inline-flex h-6 items-center rounded-full border px-2 text-xs font-semibold shadow-sm"
    :class="{
      'border-slate-200 bg-slate-50 text-slate-600': tone === 'slate',
      'border-sky-200 bg-sky-50 text-sky-700': tone === 'sky',
      'border-emerald-200 bg-emerald-50 text-emerald-700': tone === 'emerald',
      'border-amber-200 bg-amber-50 text-amber-700': tone === 'amber',
      'border-rose-200 bg-rose-50 text-rose-700': tone === 'rose',
    }"
  >
    <slot />
  </span>
</template>
