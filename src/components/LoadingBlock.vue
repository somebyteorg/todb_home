<template>
  <div class="grid gap-3">
    <div v-for="item in 6" :key="item" class="h-28 animate-pulse rounded-xl border border-white/70 bg-white/82 p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/82">
      <div class="h-4 w-1/3 rounded bg-slate-200/80 dark:bg-slate-700/70" />
      <div class="mt-4 h-3 w-2/3 rounded bg-slate-100 dark:bg-slate-800" />
      <div class="mt-2 h-3 w-1/2 rounded bg-slate-100 dark:bg-slate-800" />
    </div>
  </div>
</template>
