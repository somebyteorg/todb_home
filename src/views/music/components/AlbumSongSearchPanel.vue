<script setup lang="ts">
  import { Check, Search, X } from '@lucide/vue'
  import type { PersonListItem, SongListItem } from '@/api/types'
  import AppImage from '@/components/AppImage.vue'
  import PaginationBar from '@/components/PaginationBar.vue'
  import MusicSongCard from '@/views/music/components/MusicSongCard.vue'

  const props = defineProps<{
    songName: string
    artistKeyword: string
    selectedArtist: PersonListItem | null
    artistResults: PersonListItem[]
    artistSearching: boolean
    artistSearched: boolean
    artistError: string
    songResults: SongListItem[]
    songSearching: boolean
    songSearched: boolean
    songError: string
    songPage: number
    songPageSize: number
    songTotal: number
    hasSearchFilters: boolean
    discOptions: number[]
    activeDiscNumber: number
    selectedSongIds: Set<number>
    editLimitExceeded?: boolean
  }>()

  const emit = defineEmits<{
    'update:songName': [value: string]
    'update:artistKeyword': [value: string]
    'update:activeDiscNumber': [value: number]
    searchSongs: []
    searchPeople: []
    clearSongName: []
    clearArtist: []
    clearSearch: []
    chooseArtist: [person: PersonListItem]
    addDisc: []
    addSong: [song: SongListItem]
    changeSongPage: [page: number]
  }>()
</script>

<template>
  <div class="grid gap-4 rounded-xl border border-slate-200 bg-slate-50/80 p-3 shadow-sm dark:border-slate-800 dark:bg-slate-950/35">
    <form class="grid gap-3" @submit.prevent="emit('searchSongs')">
      <div class="grid gap-3 xl:grid-cols-[1fr_auto] xl:items-end">
        <div class="grid gap-3 md:grid-cols-2">
          <label class="grid gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            歌曲名称
            <span class="relative">
              <Search class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" :size="17" />
              <input :value="songName" class="form-input h-10 pl-9 pr-10" placeholder="搜索歌曲名称" @input="emit('update:songName', ($event.target as HTMLInputElement).value)" />
              <button
                v-if="songName"
                type="button"
                class="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                aria-label="清空歌曲名称"
                @click="emit('clearSongName')"
              >
                <X :size="14" />
              </button>
            </span>
          </label>

          <label class="grid gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            艺人
            <div class="grid gap-2">
              <div
                v-if="selectedArtist"
                class="flex h-10 items-center justify-between gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3 text-sm text-sky-800 shadow-sm dark:border-sky-400/30 dark:bg-sky-500/10 dark:text-sky-100"
              >
                <span class="min-w-0 truncate">{{ selectedArtist.name }}#{{ selectedArtist.person_id }}</span>
                <button
                  type="button"
                  class="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-sky-500 transition hover:bg-sky-100 hover:text-sky-700 dark:hover:bg-sky-500/20"
                  aria-label="清空艺人"
                  @click="emit('clearArtist')"
                >
                  <X :size="14" />
                </button>
              </div>
              <div v-else class="flex gap-2">
                <span class="relative min-w-0 flex-1">
                  <input
                    :value="artistKeyword"
                    class="form-input h-10 pr-10"
                    placeholder="先搜索艺人姓名或ID"
                    @input="emit('update:artistKeyword', ($event.target as HTMLInputElement).value)"
                    @keydown.enter.prevent="emit('searchPeople')"
                  />
                  <button
                    v-if="artistKeyword"
                    type="button"
                    class="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    aria-label="清空艺人关键词"
                    @click="emit('clearArtist')"
                  >
                    <X :size="14" />
                  </button>
                </span>
                <button
                  type="button"
                  :disabled="artistSearching"
                  class="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-white hover:shadow-md disabled:pointer-events-none disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                  @click="emit('searchPeople')"
                >
                  <Search :size="14" />
                  {{ artistSearching ? '搜索中' : '找艺人' }}
                </button>
              </div>
            </div>
          </label>
        </div>

        <div class="flex flex-wrap gap-2 xl:justify-end">
          <button
            type="submit"
            :disabled="songSearching"
            class="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-sky-600 bg-sky-600 px-4 text-sm font-medium text-white shadow-sm transition hover:border-sky-700 hover:bg-sky-700 hover:shadow-md disabled:pointer-events-none disabled:opacity-50"
          >
            <Search :size="15" />
            {{ songSearching ? '搜索中' : '搜索' }}
          </button>
          <button
            type="button"
            :disabled="!hasSearchFilters"
            class="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-white hover:shadow-md disabled:pointer-events-none disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            @click="emit('clearSearch')"
          >
            <X :size="15" />
            清空
          </button>
        </div>
      </div>

      <div class="flex flex-col gap-2 rounded-lg border border-slate-200 bg-white/90 p-2 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <label class="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg bg-slate-50 px-3 text-sm text-slate-700 dark:bg-slate-950 dark:text-slate-200">
          添加到
          <select
            :value="activeDiscNumber"
            class="h-7 rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-900 outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
            @change="emit('update:activeDiscNumber', Number(($event.target as HTMLSelectElement).value))"
          >
            <option v-for="disc in discOptions" :key="disc" :value="disc">第 {{ disc }} 碟</option>
          </select>
        </label>
        <button
          type="button"
          class="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 shadow-sm transition hover:border-slate-300 hover:bg-white hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          @click="emit('addDisc')"
        >
          新增碟片
        </button>
      </div>
    </form>

    <p v-if="artistError" class="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
      {{ artistError }}
    </p>
    <div v-if="artistResults.length" class="grid gap-2 rounded-xl border border-slate-200 bg-white/90 p-2 dark:border-slate-800 dark:bg-slate-900">
      <button
        v-for="person in artistResults"
        :key="person.person_id"
        type="button"
        class="grid grid-cols-[44px_1fr_auto] items-center gap-3 rounded-lg p-2 text-left transition hover:bg-sky-50 dark:hover:bg-sky-500/10"
        @click="emit('chooseArtist', person)"
      >
        <AppImage :src="person.image_profile" :alt="person.name" ratio="profile" class="h-16 w-11 shrink-0 rounded-lg border border-slate-100 dark:border-slate-800" />
        <span class="min-w-0">
          <span class="truncate text-sm font-semibold text-slate-950 dark:text-slate-50">{{ person.name }}</span>
          <span class="mt-1 block truncate text-xs text-slate-500 dark:text-slate-400"
            >#{{ person.person_id }}<template v-if="person.original_name"> / {{ person.original_name }}</template></span
          >
        </span>
        <Check :size="15" class="shrink-0 text-slate-400" />
      </button>
    </div>
    <p
      v-else-if="artistSearched && !artistSearching && !selectedArtist"
      class="rounded-md border border-dashed border-slate-200 bg-white px-3 py-4 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
    >
      没有找到匹配的艺人。
    </p>

    <div v-if="songSearched || songSearching" class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
      <span>{{ songSearching ? '正在搜索' : `搜索结果 ${songTotal} 条` }}</span>
    </div>
    <p v-if="songError" class="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
      {{ songError }}
    </p>
    <div v-if="songResults.length" class="grid gap-3 lg:grid-cols-2">
      <MusicSongCard v-for="song in songResults" :key="song.song_id" :item="song" mode="select" :selected="selectedSongIds.has(song.song_id)" @select="emit('addSong', song)" />
    </div>
    <p
      v-else-if="songSearched && !songSearching"
      class="rounded-md border border-dashed border-slate-200 bg-white px-3 py-4 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
    >
      没有找到匹配的歌曲。
    </p>
    <PaginationBar v-if="songSearched && songTotal > songPageSize" :page="songPage" :page-size="songPageSize" :total="songTotal" @change="emit('changeSongPage', $event)" />
    <p v-if="editLimitExceeded" class="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
      当前专辑超过 1000 首歌曲，已停止批量保存，避免覆盖未载入的歌曲。
    </p>
  </div>
</template>
