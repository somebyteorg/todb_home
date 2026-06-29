<script setup lang="ts">
  import { computed } from 'vue'
  import { RouterLink } from 'vue-router'
  import { Calendar } from '@lucide/vue'
  import type { AlbumListItem } from '@/api/types'
  import AppImage from '@/components/AppImage.vue'
  import StatusPill from '@/components/StatusPill.vue'
  import { albumTypeLabel } from '@/dict/music'
  import { musicPeopleNames } from '@/views/music/musicFormat'

  const props = defineProps<{
    item: AlbumListItem
  }>()

  const typeText = computed(() => albumTypeLabel(props.item.type))
  const typeBadgeText = computed(() => (props.item.count_song > 0 ? `${typeText.value} x ${props.item.count_song}` : typeText.value))
  const artistsText = computed(() => musicPeopleNames(props.item.person_artists))
</script>

<template>
  <RouterLink
    :to="`/music/album/${item.album_id}`"
    class="app-card-hover group grid grid-cols-[92px_1fr] gap-3 rounded-xl border border-slate-200/80 bg-white/88 p-3 dark:border-slate-800 dark:bg-slate-900/88 sm:grid-cols-[118px_1fr]"
  >
    <div class="relative">
      <AppImage :src="item.image_poster" :alt="item.name" ratio="poster" class="rounded-lg ring-1 ring-slate-900/5 dark:ring-white/10" />
      <span v-if="item.is_adult" class="absolute left-2 top-2 inline-flex items-center rounded bg-rose-600/90 px-2 py-1 text-[11px] font-semibold leading-none text-white shadow-sm">成人</span>
    </div>
    <div class="grid min-h-[138px] min-w-0 grid-rows-[auto_minmax(0,1fr)] sm:min-h-[177px]">
      <div class="flex min-w-0 items-start justify-between gap-3">
        <div class="min-w-0">
          <h3 class="truncate text-sm font-semibold text-slate-950 group-hover:text-sky-700 dark:text-slate-50 dark:group-hover:text-sky-300">{{ item.name }}</h3>
          <div v-if="item.release_date || artistsText" class="mt-1 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span v-if="item.release_date" class="inline-flex items-center gap-1">
              <Calendar :size="13" />
              {{ item.release_date }}
            </span>
            <span v-if="artistsText" class="min-w-0 truncate">{{ artistsText }}</span>
          </div>
        </div>
        <StatusPill v-if="typeBadgeText" tone="sky" class="shrink-0">{{ typeBadgeText }}</StatusPill>
      </div>

      <p v-if="item.tagline" class="mt-3 line-clamp-3 whitespace-pre-line text-sm leading-5 text-slate-600 dark:text-slate-300">
        {{ item.tagline }}
      </p>
    </div>
  </RouterLink>
</template>
