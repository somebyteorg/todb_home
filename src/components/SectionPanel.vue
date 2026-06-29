<script setup lang="ts">
  import AppTooltip from '@/components/AppTooltip.vue'

  defineProps<{
    title: string
    description?: string
  }>()
</script>

<template>
  <section class="app-surface overflow-hidden rounded-xl">
    <header class="flex flex-col gap-3 border-b border-slate-100/80 bg-slate-50/70 px-4 py-3 dark:border-slate-800/80 dark:bg-slate-900/50 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 class="flex items-center gap-1.5 text-sm font-semibold text-slate-950 dark:text-slate-50">
          {{ title }}
          <AppTooltip v-if="description" :text="description" side="right" />
        </h2>
      </div>
      <div v-if="$slots.actions" class="flex shrink-0 items-center gap-2">
        <slot name="actions" />
      </div>
    </header>
    <div class="p-4">
      <slot />
    </div>
  </section>
</template>
