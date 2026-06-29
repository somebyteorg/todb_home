<script setup lang="ts">
  import { computed } from 'vue'
  import { ChevronLeft, ChevronRight } from '@lucide/vue'
  import AppButton from '@/components/AppButton.vue'

  const props = defineProps<{
    page: number
    pageSize: number
    total: number
  }>()

  const emit = defineEmits<{
    change: [page: number]
  }>()

  const pageCount = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))
  const start = computed(() => (props.total === 0 ? 0 : (props.page - 1) * props.pageSize + 1))
  const end = computed(() => Math.min(props.total, props.page * props.pageSize))
</script>

<template>
  <div
    class="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white/84 px-4 py-3 text-sm text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900/84 dark:text-slate-300 sm:flex-row sm:items-center sm:justify-between"
  >
    <div>显示 {{ start }}-{{ end }}，共 {{ total }} 条</div>
    <div class="flex items-center gap-2">
      <AppButton size="sm" :disabled="page <= 1" @click="emit('change', page - 1)">
        <ChevronLeft :size="15" />
        上一页
      </AppButton>
      <span class="min-w-20 text-center text-sm font-medium text-slate-900 dark:text-slate-100">{{ page }} / {{ pageCount }}</span>
      <AppButton size="sm" :disabled="page >= pageCount" @click="emit('change', page + 1)">
        下一页
        <ChevronRight :size="15" />
      </AppButton>
    </div>
  </div>
</template>
