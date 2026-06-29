<script setup lang="ts">
  import { Clock, Disc3, Hash, ListOrdered, Trash2 } from '@lucide/vue'
  import type { AlbumSongGroup } from '@/views/music/albumSongUtils'
  import AppButton from '@/components/AppButton.vue'
  import AppImage from '@/components/AppImage.vue'
  import { musicDurationText, musicPeopleNames } from '@/views/music/musicFormat'

  defineProps<{
    groups: AlbumSongGroup[]
    editing?: boolean
  }>()

  const emit = defineEmits<{
    remove: [songId: number]
  }>()

  function songDuration(value: number | null | undefined) {
    return musicDurationText(value)
  }
</script>

<template>
  <div class="grid gap-4">
    <section v-for="group in groups" :key="group.discNumber" class="grid gap-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="inline-flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-100">
          <Disc3 :size="15" class="text-slate-400" />
          第 {{ group.discNumber }} 碟
        </h3>
        <span class="text-xs text-slate-500 dark:text-slate-400">{{ group.rows.length }} 首</span>
      </div>

      <article
        v-for="item in group.rows"
        :key="item.song.song_id"
        class="app-card-hover grid gap-3 rounded-xl border border-slate-200/80 bg-white/88 p-3 dark:border-slate-800 dark:bg-slate-900/88 md:grid-cols-[76px_1fr]"
      >
        <RouterLink :to="`/music/song/${item.song.song_id}`" class="relative block overflow-hidden rounded-lg border border-slate-100 ring-1 ring-slate-900/5 dark:border-slate-800 dark:ring-white/10">
          <AppImage :src="item.song.image_poster" :alt="item.song.name" ratio="poster" />
          <span v-if="item.song.is_adult" class="absolute left-2 top-2 rounded bg-rose-600/90 px-2 py-1 text-[11px] font-semibold leading-none text-white shadow-sm">成人</span>
        </RouterLink>

        <div class="grid min-w-0 gap-3">
          <div class="flex min-w-0 items-start justify-between gap-3">
            <div class="min-w-0">
              <RouterLink :to="`/music/song/${item.song.song_id}`" class="truncate text-sm font-semibold text-slate-950 hover:text-sky-700 dark:text-slate-50 dark:hover:text-sky-300">
                {{ item.song.name }}
              </RouterLink>
              <div
                v-if="item.song.release_date || musicPeopleNames(item.song.person_artists)"
                class="mt-1 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400"
              >
                <span v-if="item.song.release_date">{{ item.song.release_date }}</span>
                <span v-if="musicPeopleNames(item.song.person_artists)" class="min-w-0 truncate">{{ musicPeopleNames(item.song.person_artists) }}</span>
              </div>
            </div>
            <span v-if="songDuration(item.song.duration)" class="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-300">
              <Clock :size="13" />
              {{ songDuration(item.song.duration) }}
            </span>
          </div>

          <p v-if="item.song.tagline" class="line-clamp-2 whitespace-pre-line text-sm leading-5 text-slate-600 dark:text-slate-300">
            {{ item.song.tagline }}
          </p>

          <div class="flex flex-col gap-3 border-t border-slate-100 pt-3 dark:border-slate-800 lg:flex-row lg:items-end lg:justify-between">
            <div v-if="editing" class="grid gap-2 sm:grid-cols-3">
              <label class="grid gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                碟片
                <input v-model.number="item.disc_number" type="number" min="1" class="form-input h-9 px-2" />
              </label>
              <label class="grid gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                曲序
                <input v-model.number="item.track_number" type="number" min="1" class="form-input h-9 px-2" />
              </label>
              <label class="grid gap-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                排序
                <input v-model.number="item.sort" type="number" min="1" class="form-input h-9 px-2" />
              </label>
            </div>
            <div v-else class="flex flex-wrap gap-2">
              <span class="inline-flex h-7 items-center gap-1 rounded-lg bg-slate-100 px-2 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <Disc3 :size="13" />
                碟片 {{ item.disc_number }}
              </span>
              <span class="inline-flex h-7 items-center gap-1 rounded-lg bg-slate-100 px-2 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <Hash :size="13" />
                曲序 {{ item.track_number }}
              </span>
              <span class="inline-flex h-7 items-center gap-1 rounded-lg bg-slate-100 px-2 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <ListOrdered :size="13" />
                排序 {{ item.sort }}
              </span>
            </div>

            <AppButton v-if="editing" size="sm" variant="danger" class="self-start lg:self-end" @click="emit('remove', item.song.song_id)">
              <Trash2 :size="14" />
              移除
            </AppButton>
          </div>
        </div>
      </article>
    </section>
  </div>
</template>
