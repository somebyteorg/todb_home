<script setup lang="ts">
  import { ArrowLeft, Trash2 } from '@lucide/vue'
  import type { RouteLocationRaw } from 'vue-router'
  import AppButton from '@/components/AppButton.vue'
  import ErrorState from '@/components/ErrorState.vue'
  import SaveBar from '@/components/SaveBar.vue'

  withDefaults(
    defineProps<{
      title: string
      backTo: RouteLocationRaw
      backLabel: string
      loading?: boolean
      saving?: boolean
      loadError?: string
      saveError?: string
      canEdit?: boolean
      showDelete?: boolean
      deleteText?: string
    }>(),
    {
      loading: false,
      saving: false,
      loadError: '',
      saveError: '',
      canEdit: true,
      showDelete: false,
      deleteText: '删除',
    },
  )

  const emit = defineEmits<{
    submit: []
    retry: []
    delete: []
  }>()
</script>

<template>
  <form class="grid gap-5" @submit.prevent="emit('submit')">
    <div class="flex flex-wrap items-center gap-3">
      <AppButton :to="backTo" variant="ghost">
        <ArrowLeft :size="16" />
        {{ backLabel }}
      </AppButton>
      <h1 class="text-2xl font-semibold tracking-normal text-slate-950 dark:text-slate-50">{{ title }}</h1>
    </div>

    <ErrorState v-if="loadError" :message="loadError" @retry="emit('retry')" />
    <div v-if="saveError" class="rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-800 shadow-sm dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
      {{ saveError }}
    </div>
    <div v-if="loading" class="app-surface rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">正在读取资料</div>

    <template v-else>
      <div class="app-surface rounded-xl p-4 sm:p-5">
        <slot />
      </div>

      <SaveBar :back-to="backTo" :saving="saving" :disabled="!canEdit" hide-back>
        <template #before-save>
          <AppButton v-if="showDelete" variant="danger" @click="emit('delete')">
            <Trash2 :size="16" />
            {{ deleteText }}
          </AppButton>
        </template>
      </SaveBar>
    </template>
  </form>
</template>
