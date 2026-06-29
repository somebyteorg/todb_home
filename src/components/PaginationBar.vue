<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { ChevronLeft, ChevronRight } from '@lucide/vue'
  import { pageSizeOptions as defaultPageSizeOptions } from '@/composables/pagination'
  import AppButton from '@/components/AppButton.vue'

  const props = withDefaults(
    defineProps<{
      page: number
      pageSize: number
      total: number
      pageSizeOptions?: number[]
      showPageSize?: boolean
      showQuickJump?: boolean
    }>(),
    {
      pageSizeOptions: () => defaultPageSizeOptions,
      showPageSize: false,
      showQuickJump: false,
    },
  )

  const emit = defineEmits<{
    change: [page: number]
    'page-size-change': [pageSize: number]
  }>()

  const pageCount = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)))
  const start = computed(() => (props.total === 0 ? 0 : (props.page - 1) * props.pageSize + 1))
  const end = computed(() => Math.min(props.total, props.page * props.pageSize))
  const jumpValue = ref(String(props.page))
  const pageSizeSelectOptions = computed(() => [...new Set([...props.pageSizeOptions, props.pageSize])].sort((a, b) => a - b))

  function clampPage(value: string | number) {
    const next = Number(value)

    if (!Number.isFinite(next)) {
      return props.page
    }

    return Math.min(pageCount.value, Math.max(1, Math.floor(next)))
  }

  function submitJump() {
    const nextPage = clampPage(jumpValue.value)
    jumpValue.value = String(nextPage)

    if (nextPage !== props.page) {
      emit('change', nextPage)
    }
  }

  function changePageSize(value: string) {
    const nextPageSize = Number(value)

    if (Number.isFinite(nextPageSize) && nextPageSize !== props.pageSize) {
      emit('page-size-change', nextPageSize)
    }
  }

  watch(
    () => props.page,
    (value) => {
      jumpValue.value = String(value)
    },
  )
</script>

<template>
  <div
    class="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white/84 px-4 py-3 text-sm text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900/84 dark:text-slate-300 lg:flex-row lg:items-center lg:justify-between"
  >
    <div>显示 {{ start }}-{{ end }}，共 {{ total }} 条</div>
    <div class="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
      <label v-if="showPageSize" class="flex h-8 items-center gap-2 whitespace-nowrap text-xs font-medium text-slate-500 dark:text-slate-400">
        每页
        <select
          :value="pageSize"
          class="h-8 rounded-lg border border-slate-200 bg-white px-2 text-sm font-semibold text-slate-700 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-sky-400"
          @change="changePageSize(($event.target as HTMLSelectElement).value)"
        >
          <option v-for="option in pageSizeSelectOptions" :key="option" :value="option">{{ option }}</option>
        </select>
        条
      </label>

      <form v-if="showQuickJump" class="flex items-center gap-2" @submit.prevent="submitJump">
        <label class="flex h-8 items-center gap-2 whitespace-nowrap text-xs font-medium text-slate-500 dark:text-slate-400">
          跳至
          <input
            v-model="jumpValue"
            type="number"
            min="1"
            :max="pageCount"
            class="h-8 w-20 rounded-lg border border-slate-200 bg-white px-2 text-center text-sm font-semibold text-slate-700 outline-none transition focus:border-sky-500 focus:ring-2 focus:ring-sky-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-sky-400"
          />
        </label>
        <AppButton size="sm" type="submit">跳转</AppButton>
      </form>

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
  </div>
</template>
