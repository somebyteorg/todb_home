<script setup lang="ts">
  import { DatabaseSearch } from '@lucide/vue'

  withDefaults(
    defineProps<{
      title?: string
      description?: string
    }>(),
    {
      title: '没有匹配数据',
      description: '调整搜索条件后再试。',
    },
  )
</script>

<template>
  <div class="flex min-h-60 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-white/82 p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900/82">
    <div class="flex h-12 w-12 items-center justify-center rounded-full bg-sky-50 text-sky-300 ring-1 ring-sky-100 dark:bg-sky-500/10 dark:text-sky-300 dark:ring-sky-400/20">
      <DatabaseSearch :size="28" stroke-width="1.7" />
    </div>
    <h3 class="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">{{ title }}</h3>
    <p class="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{{ description }}</p>
  </div>
</template>
