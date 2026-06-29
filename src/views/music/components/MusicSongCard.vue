<script setup lang="ts">
  import { computed } from 'vue'
  import { RouterLink, useRouter } from 'vue-router'
  import { Calendar, Check, Plus } from '@lucide/vue'
  import type { SongListItem } from '@/api/types'
  import AppImage from '@/components/AppImage.vue'
  import { musicDurationText, musicPeopleNames } from '@/views/music/musicFormat'

  const props = withDefaults(
    defineProps<{
      item: SongListItem
      mode?: 'open' | 'select'
      selected?: boolean
    }>(),
    {
      mode: 'open',
      selected: false,
    },
  )

  const emit = defineEmits<{
    select: [item: SongListItem]
  }>()

  const router = useRouter()
  const artistsText = computed(() => musicPeopleNames(props.item.person_artists))
  const durationText = computed(() => musicDurationText(props.item.duration))
  const isSelectMode = computed(() => props.mode === 'select')

  function openSong() {
    if (props.mode === 'select') {
      if (!props.selected) {
        emit('select', props.item)
      }
      return
    }

    void router.push(`/music/song/${props.item.song_id}`)
  }
</script>

<template>
  <article
    :role="isSelectMode ? 'button' : 'link'"
    tabindex="0"
    class="app-card-hover group grid grid-cols-[92px_1fr] gap-3 rounded-xl border bg-white/88 p-3 dark:bg-slate-900/88 sm:grid-cols-[118px_1fr]"
    :class="selected ? 'border-emerald-200 bg-emerald-50/55 dark:border-emerald-400/30 dark:bg-emerald-500/10' : 'border-slate-200/80 dark:border-slate-800'"
    :aria-disabled="isSelectMode && selected ? 'true' : undefined"
    @click="openSong"
    @keydown.enter.prevent="openSong"
    @keydown.space.prevent="openSong"
  >
    <div class="relative">
      <AppImage :src="item.image_poster" :alt="item.name" ratio="poster" class="rounded-lg ring-1 ring-slate-900/5 dark:ring-white/10" />
      <span v-if="item.is_adult" class="absolute left-2 top-2 inline-flex items-center rounded bg-rose-600/90 px-2 py-1 text-[11px] font-semibold leading-none text-white shadow-sm">成人</span>
    </div>
    <div class="grid min-h-[138px] min-w-0 grid-rows-[auto_minmax(0,1fr)_auto] sm:min-h-[177px]">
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
        <span class="flex shrink-0 items-center gap-2">
          <span v-if="durationText" class="text-xs font-semibold text-slate-500 dark:text-slate-300">{{ durationText }}</span>
          <span
            v-if="isSelectMode"
            class="inline-flex h-7 items-center gap-1 rounded-md border px-2 text-xs font-medium"
            :class="
              selected
                ? 'border-emerald-200 bg-white text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/10 dark:text-emerald-200'
                : 'border-sky-100 bg-sky-50 text-sky-700 dark:border-sky-400/30 dark:bg-sky-500/10 dark:text-sky-200'
            "
          >
            <Check v-if="selected" :size="13" />
            <Plus v-else :size="13" />
            {{ selected ? '已添加' : '添加' }}
          </span>
        </span>
      </div>

      <p v-if="item.tagline" class="mt-3 line-clamp-3 whitespace-pre-line text-sm leading-5 text-slate-600 dark:text-slate-300">
        {{ item.tagline }}
      </p>
      <div v-else />

      <div v-if="item.albums.length" class="mt-3 flex min-w-0 flex-wrap gap-1.5 border-t border-slate-100 pt-3 dark:border-slate-800">
        <RouterLink
          v-for="album in item.albums"
          :key="album.id"
          :to="`/music/album/${album.id}`"
          class="min-w-0 max-w-full truncate rounded-md bg-slate-100 px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-sky-50 hover:text-sky-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-sky-500/15 dark:hover:text-sky-300"
          @click.stop
        >
          {{ album.name }}
        </RouterLink>
      </div>
    </div>
  </article>
</template>
