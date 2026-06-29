<script setup lang="ts">
  import { computed, onMounted, reactive, ref } from 'vue'
  import { Pencil, Save } from '@lucide/vue'
  import { getAlbumSongsPage, getPerson, getSongs, queryPeople, saveAlbumSongs } from '@/api'
  import type { AlbumSong, PersonDetail, PersonListItem, SongListItem } from '@/api/types'
  import AppButton from '@/components/AppButton.vue'
  import PaginationBar from '@/components/PaginationBar.vue'
  import SectionPanel from '@/components/SectionPanel.vue'
  import { useConfirm } from '@/composables/confirm'
  import { useSignStore } from '@/stores/sign'
  import { albumSongToRow, compareAlbumSongRows, groupAlbumSongRows, maxAlbumSongRowNumber, normalizePositiveNumber, type AlbumSongRow } from '@/views/music/albumSongUtils'
  import AlbumSongSearchPanel from '@/views/music/components/AlbumSongSearchPanel.vue'
  import AlbumSongTrackList from '@/views/music/components/AlbumSongTrackList.vue'

  const props = defineProps<{
    albumId: string | number
    countSong?: number | null
  }>()

  const sign = useSignStore()
  const { confirm } = useConfirm()

  const songs = ref<AlbumSongRow[]>([])
  const total = ref(0)
  const page = ref(1)
  const pageSize = 10
  const loading = ref(false)
  const loadedSongCount = ref(false)

  const editing = ref(false)
  const saving = ref(false)
  const editLimitExceeded = ref(false)
  const activeDiscNumber = ref(1)
  const draft = reactive<Record<number, AlbumSongRow>>({})

  const searchForm = reactive({ name: '' })
  const searching = ref(false)
  const searched = ref(false)
  const searchError = ref('')
  const searchResults = ref<SongListItem[]>([])
  const searchPage = ref(1)
  const searchPageSize = 10
  const searchTotal = ref(0)

  const personKeyword = ref('')
  const personSearching = ref(false)
  const personSearched = ref(false)
  const personSearchError = ref('')
  const personResults = ref<PersonListItem[]>([])
  const selectedArtist = ref<PersonListItem | null>(null)

  const sectionTitle = computed(() => {
    const count = loadedSongCount.value ? total.value : (props.countSong ?? 0)
    return count > 0 ? `收录歌曲 ${count} 首` : '收录歌曲'
  })
  const draftRows = computed(() => Object.values(draft).sort(compareAlbumSongRows))
  const visibleRows = computed(() => (editing.value ? draftRows.value : songs.value))
  const visibleGroups = computed(() => groupAlbumSongRows(visibleRows.value))
  const selectedSongIds = computed(() => new Set(draftRows.value.map((item) => item.song.song_id)))
  const discOptions = computed(() => {
    const discs = new Set(draftRows.value.map((item) => normalizePositiveNumber(item.disc_number, 1)))
    discs.add(normalizePositiveNumber(activeDiscNumber.value, 1))
    return [...discs].sort((a, b) => a - b)
  })
  const nextDiscNumber = computed(() => Math.max(0, ...discOptions.value) + 1)
  const hasSearchFilters = computed(() => Boolean(searchForm.name.trim() || selectedArtist.value))

  function resetDraft() {
    for (const id of Object.keys(draft)) {
      delete draft[Number(id)]
    }
  }

  function hydrateDraft(items: AlbumSong[]) {
    resetDraft()

    for (const item of items) {
      draft[item.song.song_id] = albumSongToRow(item)
    }
  }

  async function load() {
    loading.value = true

    try {
      const result = await getAlbumSongsPage(props.albumId, page.value, pageSize)
      songs.value = result.items.map(albumSongToRow)
      total.value = result.total
      loadedSongCount.value = true

      if (!editing.value) {
        resetDraft()
      }
    } finally {
      loading.value = false
    }
  }

  async function loadDraft() {
    loading.value = true

    try {
      const editPageSize = 1000
      const result = await getAlbumSongsPage(props.albumId, 1, editPageSize)
      total.value = result.total
      loadedSongCount.value = true
      editLimitExceeded.value = result.total > editPageSize
      hydrateDraft(result.items)
      activeDiscNumber.value = result.items.length ? Math.min(...result.items.map((item) => normalizePositiveNumber(item.disc_number, 1))) : 1
    } finally {
      loading.value = false
    }
  }

  async function toggleEditing() {
    if (editing.value) {
      editing.value = false
      resetSearch()
      editLimitExceeded.value = false
      await load()
      return
    }

    await loadDraft()
    resetSearch()
    editing.value = true
  }

  async function changePage(nextPage: number) {
    page.value = nextPage
    await load()
  }

  async function searchSongs(nextPage = 1) {
    if (personKeyword.value.trim() && !selectedArtist.value) {
      searchError.value = '请先从艺人搜索结果中选择一个艺人。'
      searched.value = false
      searchResults.value = []
      searchTotal.value = 0
      return
    }

    const requestedPage = Math.max(1, nextPage)
    searching.value = true
    searchError.value = ''

    try {
      const result = await getSongs({
        name: searchForm.name.trim(),
        person_id_artist: selectedArtist.value?.person_id || '',
        page: requestedPage,
        page_size: searchPageSize,
      })
      searchPage.value = result.page || requestedPage
      searchTotal.value = result.total
      searchResults.value = result.items
      searched.value = true
    } catch (err) {
      searchError.value = err instanceof Error ? err.message : '搜索失败，请稍后重试。'
    } finally {
      searching.value = false
    }
  }

  function resetSearch() {
    searchForm.name = ''
    personKeyword.value = ''
    selectedArtist.value = null
    personResults.value = []
    personSearched.value = false
    personSearchError.value = ''
    searchResults.value = []
    searchPage.value = 1
    searchTotal.value = 0
    searched.value = false
    searchError.value = ''
  }

  function clearSearchInputs() {
    searchForm.name = ''
    clearArtist()
    resetSongSearchResults()
  }

  async function changeSongSearchPage(nextPage: number) {
    await searchSongs(nextPage)
  }

  function resetSongSearchResults() {
    searchResults.value = []
    searchPage.value = 1
    searchTotal.value = 0
    searched.value = false
    searchError.value = ''
  }

  async function searchPeople() {
    personSearching.value = true
    personSearchError.value = ''

    try {
      const keyword = personKeyword.value.trim()
      const result = await queryPeople({ name: keyword, page_size: 10 })
      const items = [...result.items]

      if (/^\d+$/.test(keyword)) {
        const id = Number(keyword)

        if (!items.some((person) => person.person_id === id)) {
          const person = await fetchPersonById(id)

          if (person) {
            items.unshift(person)
          }
        }
      }

      personResults.value = items
      personSearched.value = true
    } catch (err) {
      personSearchError.value = err instanceof Error ? err.message : '艺人搜索失败，请稍后重试。'
    } finally {
      personSearching.value = false
    }
  }

  function chooseArtist(person: PersonListItem) {
    selectedArtist.value = person
    personKeyword.value = person.name
    personResults.value = []
    personSearched.value = false
    personSearchError.value = ''
  }

  function clearArtist() {
    selectedArtist.value = null
    personKeyword.value = ''
    personResults.value = []
    personSearched.value = false
    personSearchError.value = ''
  }

  function addSong(song: SongListItem) {
    if (draft[song.song_id]) {
      return
    }

    const discNumber = normalizePositiveNumber(activeDiscNumber.value, 1)
    const discRows = draftRows.value.filter((item) => normalizePositiveNumber(item.disc_number, 1) === discNumber)
    const nextTrackNumber = maxAlbumSongRowNumber(discRows, 'track_number') + 1
    const nextSort = maxAlbumSongRowNumber(draftRows.value, 'sort') + 1

    draft[song.song_id] = {
      disc_number: discNumber,
      track_number: nextTrackNumber,
      sort: nextSort,
      song,
    }
  }

  function addDisc() {
    activeDiscNumber.value = nextDiscNumber.value
  }

  async function removeSong(songId: number) {
    const ok = await confirm({
      title: '移除歌曲',
      message: '确定从这张专辑中移除这首歌吗？',
      confirmText: '移除',
      tone: 'danger',
    })

    if (ok) {
      delete draft[songId]
    }
  }

  async function save() {
    if (editLimitExceeded.value) {
      return
    }

    saving.value = true

    try {
      await saveAlbumSongs(
        props.albumId,
        draftRows.value.map((item) => ({
          song_id: item.song.song_id,
          disc_number: normalizePositiveNumber(item.disc_number, 1),
          track_number: normalizePositiveNumber(item.track_number, 1),
          sort: normalizePositiveNumber(item.sort, 1),
        })),
      )
      editing.value = false
      resetSearch()
      editLimitExceeded.value = false
      await load()
    } finally {
      saving.value = false
    }
  }

  async function fetchPersonById(personId: number) {
    try {
      return personDetailToListItem(await getPerson(personId))
    } catch {
      return null
    }
  }

  function personDetailToListItem(person: PersonDetail): PersonListItem {
    return {
      person_id: person.person_id,
      name: person.name,
      original_name: person.original_name,
      tagline: person.tagline,
      biography: person.biography,
      birthday: person.birthday,
      deathday: person.deathday,
      gender: person.gender,
      birthplace: person.birthplace,
      is_virtual: person.is_virtual,
      is_adult: person.is_adult,
      image_profile: person.image_profile,
      image_backdrop: person.image_backdrop,
    }
  }

  onMounted(() => {
    void load()
  })
</script>

<template>
  <SectionPanel :title="sectionTitle" description="按碟片和曲序展示这张专辑中的歌曲。">
    <template #actions>
      <AppButton v-if="sign.isSignedIn" size="sm" :disabled="loading" @click="toggleEditing">
        <Pencil :size="15" />
        {{ editing ? '退出编辑' : '编辑歌曲' }}
      </AppButton>
    </template>

    <div class="grid gap-4">
      <AlbumSongSearchPanel
        v-if="editing"
        v-model:song-name="searchForm.name"
        v-model:artist-keyword="personKeyword"
        v-model:active-disc-number="activeDiscNumber"
        :selected-artist="selectedArtist"
        :artist-results="personResults"
        :artist-searching="personSearching"
        :artist-searched="personSearched"
        :artist-error="personSearchError"
        :song-results="searchResults"
        :song-searching="searching"
        :song-searched="searched"
        :song-error="searchError"
        :song-page="searchPage"
        :song-page-size="searchPageSize"
        :song-total="searchTotal"
        :has-search-filters="hasSearchFilters"
        :disc-options="discOptions"
        :selected-song-ids="selectedSongIds"
        :edit-limit-exceeded="editLimitExceeded"
        @search-songs="searchSongs(1)"
        @change-song-page="changeSongSearchPage"
        @search-people="searchPeople"
        @clear-song-name="searchForm.name = ''"
        @clear-artist="clearArtist"
        @clear-search="clearSearchInputs"
        @choose-artist="chooseArtist"
        @add-disc="addDisc"
        @add-song="addSong"
      />

      <div v-if="loading" class="rounded-md border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">正在加载歌曲</div>
      <AlbumSongTrackList v-else-if="visibleRows.length" :groups="visibleGroups" :editing="editing" @remove="removeSong" />
      <p v-else class="text-sm text-slate-500">暂无收录歌曲。</p>

      <div v-if="editing" class="flex justify-end">
        <AppButton variant="primary" :disabled="saving || editLimitExceeded" @click="save">
          <Save :size="15" />
          保存收录歌曲
        </AppButton>
      </div>

      <PaginationBar v-if="!editing && total > pageSize" :page="page" :page-size="pageSize" :total="total" @change="changePage" />
    </div>
  </SectionPanel>
</template>
