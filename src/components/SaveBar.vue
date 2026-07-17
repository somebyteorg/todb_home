<script setup lang="ts">
  import { ArrowLeft, Save } from '@lucide/vue'
  import type { RouteLocationRaw } from 'vue-router'
  import AppButton from '@/components/AppButton.vue'

  withDefaults(
    defineProps<{
      backTo: RouteLocationRaw
      saving?: boolean
      disabled?: boolean
      saveText?: string
      hideBack?: boolean
    }>(),
    {
      saving: false,
      disabled: false,
      saveText: '保存资料',
      hideBack: false,
    },
  )
</script>

<template>
  <div
    class="sticky bottom-0 z-20 -mx-4 border-t border-slate-200 bg-white/88 px-4 py-3 shadow-[0_-10px_30px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/82 dark:shadow-black/16 sm:mx-0 sm:rounded-xl sm:border"
  >
    <div class="flex items-center gap-3" :class="hideBack ? 'justify-end' : 'justify-between'">
      <AppButton v-if="!hideBack" :to="backTo" variant="ghost">
        <ArrowLeft :size="16" />
        返回
      </AppButton>
      <div class="flex items-center gap-2">
        <slot name="before-save" />
        <AppButton type="submit" variant="primary" :disabled="disabled || saving">
          <Save :size="16" />
          {{ saving ? '保存中' : saveText }}
        </AppButton>
      </div>
    </div>
  </div>
</template>
