<script setup lang="ts">
  import { Search, X } from '@lucide/vue'
  import AppButton from '@/components/AppButton.vue'

  defineProps<{
    modelValue: string
    placeholder?: string
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: string]
    submit: []
    reset: []
  }>()
</script>

<template>
  <form class="app-surface rounded-xl p-3" @submit.prevent="emit('submit')">
    <div class="flex flex-col gap-3 lg:flex-row lg:items-center">
      <div v-if="$slots.leading" class="flex flex-wrap items-center gap-2">
        <slot name="leading" />
      </div>
      <label class="relative min-w-0 flex-1">
        <Search class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" :size="17" />
        <input
          :value="modelValue"
          :placeholder="placeholder || '搜索标题、姓名或关键词'"
          class="h-10 w-full rounded-lg border border-slate-200 bg-slate-50/70 pl-9 pr-10 text-sm text-slate-900 outline-none transition focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-100 dark:border-slate-700 dark:bg-slate-950/35 dark:text-slate-100 dark:focus:border-sky-400 dark:focus:bg-slate-900"
          @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
        />
        <button
          v-if="modelValue"
          type="button"
          class="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          aria-label="清空"
          @click="emit('update:modelValue', '')"
        >
          <X :size="14" />
        </button>
      </label>
      <div v-if="$slots.filters" class="flex flex-wrap items-center gap-2">
        <slot name="filters" />
      </div>
      <div class="flex shrink-0 items-center gap-2">
        <AppButton type="submit" variant="primary">
          <Search :size="16" />
          搜索
        </AppButton>
        <AppButton variant="ghost" @click="emit('reset')">
          <X :size="16" />
          清空
        </AppButton>
      </div>
    </div>
  </form>
</template>
