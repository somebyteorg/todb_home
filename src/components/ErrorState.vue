<script setup lang="ts">
  import { RefreshCw } from '@lucide/vue'
  import AppButton from '@/components/AppButton.vue'

  withDefaults(
    defineProps<{
      message?: string
    }>(),
    {
      message: '请求失败，请稍后重试。',
    },
  )

  defineEmits<{
    retry: []
  }>()
</script>

<template>
  <div class="rounded-xl border border-rose-100 bg-rose-50/90 p-5 text-rose-800 shadow-sm dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-200">
    <div class="text-sm font-semibold">加载失败</div>
    <p class="mt-1 text-sm text-rose-700 dark:text-rose-200">{{ message }}</p>
    <AppButton class="mt-4" size="sm" variant="danger" @click="$emit('retry')">
      <RefreshCw :size="15" />
      重试
    </AppButton>
  </div>
</template>
