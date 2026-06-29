<script setup lang="ts">
  import { computed } from 'vue'
  import type { RouteLocationRaw } from 'vue-router'
  import { Calendar, Pencil } from '@lucide/vue'
  import AppButton from '@/components/AppButton.vue'
  import AppImage from '@/components/AppImage.vue'
  import StatusPill from '@/components/StatusPill.vue'

  const props = withDefaults(
    defineProps<{
      to: RouteLocationRaw
      editTo?: RouteLocationRaw
      title: string
      subtitle?: string
      description?: string | null
      image?: string | null
      date?: string | null
      meta?: string
      badge?: string
      score?: number | null
      adult?: boolean | null
      imageRatio?: 'poster' | 'profile' | 'square'
      descriptionLines?: number
      adultOverlay?: boolean
    }>(),
    {
      imageRatio: 'poster',
      score: null,
      adult: false,
      descriptionLines: 3,
      adultOverlay: false,
    },
  )

  const descriptionStyle = computed(() => ({
    display: '-webkit-box',
    WebkitBoxOrient: 'vertical' as const,
    WebkitLineClamp: String(Math.max(1, props.descriptionLines)),
  }))
</script>

<template>
  <article class="app-card-hover group overflow-hidden rounded-xl border border-slate-200/80 bg-white/88 dark:border-slate-800 dark:bg-slate-900/88">
    <RouterLink :to="to" class="grid grid-cols-[92px_1fr] gap-3 p-3 sm:grid-cols-[118px_1fr]">
      <div class="relative">
        <AppImage :src="image" :alt="title" :ratio="imageRatio" class="rounded-lg ring-1 ring-slate-900/5 dark:ring-white/10" />
        <span v-if="adult && adultOverlay" class="absolute left-2 top-2 inline-flex items-center rounded bg-rose-600/90 px-2 py-1 text-[11px] font-semibold leading-none text-white shadow-sm">
          成人
        </span>
        <span v-if="score !== null" class="absolute right-2 top-2 inline-flex items-center rounded bg-slate-950/75 px-2 py-1 text-[11px] font-semibold leading-none text-white shadow-sm">
          {{ score?.toFixed(1) }}
        </span>
      </div>
      <div class="grid min-h-[138px] min-w-0 grid-rows-[auto_minmax(0,1fr)_auto] sm:min-h-[177px]">
        <div class="flex min-w-0 items-start justify-between gap-3">
          <div class="min-w-0">
            <h3 class="truncate text-sm font-semibold text-slate-950 group-hover:text-sky-700 dark:text-slate-50 dark:group-hover:text-sky-300">{{ title }}</h3>
            <p v-if="subtitle" class="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">{{ subtitle }}</p>
          </div>
          <StatusPill v-if="badge" tone="sky">{{ badge }}</StatusPill>
        </div>
        <p v-if="description" class="mt-2 overflow-hidden whitespace-pre-line text-sm leading-5 text-slate-600 dark:text-slate-300" :style="descriptionStyle">{{ description }}</p>
        <div v-else />
        <div class="flex min-w-0 flex-wrap items-end gap-x-4 gap-y-2 self-end border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span v-if="date" class="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300">
            <Calendar :size="14" />
            {{ date }}
          </span>
          <span v-if="meta" class="min-w-0 truncate">{{ meta }}</span>
          <StatusPill v-if="adult && !adultOverlay" tone="rose">成人</StatusPill>
        </div>
      </div>
    </RouterLink>
    <div v-if="editTo" class="border-t border-slate-100 px-3 py-2 dark:border-slate-800">
      <AppButton :to="editTo" size="sm" variant="ghost">
        <Pencil :size="14" />
        编辑
      </AppButton>
    </div>
  </article>
</template>
