<script setup lang="ts">
  import { computed, onActivated, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { Disc3, ListMusic, Plus } from '@lucide/vue'
  import { getAlbums, getSongs } from '@/api'
  import type { AlbumListItem, SongListItem } from '@/api/types'
  import AppButton from '@/components/AppButton.vue'
  import EmptyState from '@/components/EmptyState.vue'
  import ErrorState from '@/components/ErrorState.vue'
  import LoadingBlock from '@/components/LoadingBlock.vue'
  import PageHeader from '@/components/PageHeader.vue'
  import PaginationBar from '@/components/PaginationBar.vue'
  import SearchToolbar from '@/components/SearchToolbar.vue'
  import { defaultPageSize, normalizePage, normalizePageSize, pageSizeOptions } from '@/composables/pagination'
  import { useSignStore } from '@/stores/sign'
  import MusicAlbumCard from '@/views/music/components/MusicAlbumCard.vue'
  import MusicSongCard from '@/views/music/components/MusicSongCard.vue'

  const route = useRoute()
  const router = useRouter()
  const sign = useSignStore()
  const tab = ref<'album' | 'song'>('album')
  const keyword = ref('')
  const page = ref(1)
  const pageSize = ref(defaultPageSize)
  const total = ref(0)
  const albums = ref<AlbumListItem[]>([])
  const songs = ref<SongListItem[]>([])
  const loading = ref(false)
  const error = ref('')
  const lastLoadedFullPath = ref('')

  const currentItemsLength = computed(() => (tab.value === 'album' ? albums.value.length : songs.value.length))

  function syncFromRoute() {
    tab.value = route.query.tab === 'song' ? 'song' : 'album'
    keyword.value = typeof route.query.q === 'string' ? route.query.q : ''
    page.value = normalizePage(route.query.page)
    pageSize.value = normalizePageSize(route.query.page_size)
  }

  function isCurrentListRoute() {
    return route.path === '/music'
  }

  async function loadCurrentRoute() {
    if (!isCurrentListRoute() || route.fullPath === lastLoadedFullPath.value) {
      return
    }

    lastLoadedFullPath.value = route.fullPath
    syncFromRoute()
    await load()
  }

  async function load() {
    loading.value = true
    error.value = ''

    try {
      if (tab.value === 'album') {
        const result = await getAlbums({ name: keyword.value, page: page.value, page_size: pageSize.value })
        albums.value = result.items
        songs.value = []
        total.value = result.total
      } else {
        const result = await getSongs({ name: keyword.value, page: page.value, page_size: pageSize.value })
        songs.value = result.items
        albums.value = []
        total.value = result.total
      }
    } catch (err) {
      error.value = err instanceof Error ? err.message : '资料加载失败'
    } finally {
      loading.value = false
    }
  }

  async function pushQuery() {
    await router.push({
      path: '/music',
      query: {
        tab: tab.value === 'song' ? 'song' : undefined,
        q: keyword.value || undefined,
        page: page.value > 1 ? String(page.value) : undefined,
        page_size: pageSize.value !== defaultPageSize ? String(pageSize.value) : undefined,
      },
    })
  }

  async function search() {
    page.value = 1
    await pushQuery()
  }

  async function reset() {
    keyword.value = ''
    page.value = 1
    pageSize.value = defaultPageSize
    await pushQuery()
  }

  async function switchTab(nextTab: 'album' | 'song') {
    tab.value = nextTab
    page.value = 1
    await pushQuery()
  }

  async function changePage(nextPage: number) {
    page.value = nextPage
    await pushQuery()
  }

  async function changePageSize(nextPageSize: number) {
    pageSize.value = nextPageSize
    page.value = 1
    await pushQuery()
  }

  watch(
    () => route.fullPath,
    () => {
      void loadCurrentRoute()
    },
  )

  onMounted(() => {
    void loadCurrentRoute()
  })

  onActivated(() => {
    void loadCurrentRoute()
  })
</script>

<template>
  <div class="grid gap-5">
    <PageHeader title="音乐" description="浏览专辑和歌曲资料，查看封面、艺人、发行时间和收录关系。">
      <template #actions>
        <AppButton v-if="sign.hasRoles" to="/music/album/new" variant="primary">
          <Plus :size="16" />
          新建专辑
        </AppButton>
        <AppButton v-if="sign.hasRoles" to="/music/song/new">
          <Plus :size="16" />
          新建歌曲
        </AppButton>
      </template>
    </PageHeader>

    <SearchToolbar v-model="keyword" :placeholder="tab === 'album' ? '搜索专辑名称' : '搜索歌曲名称'" @submit="search" @reset="reset">
      <template #leading>
        <div class="inline-flex rounded-lg border border-slate-200 bg-white p-1">
          <button
            type="button"
            class="inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition"
            :class="tab === 'album' ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:bg-slate-50'"
            @click="switchTab('album')"
          >
            <Disc3 :size="16" />
            专辑
          </button>
          <button
            type="button"
            class="inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition"
            :class="tab === 'song' ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:bg-slate-50'"
            @click="switchTab('song')"
          >
            <ListMusic :size="16" />
            歌曲
          </button>
        </div>
      </template>
    </SearchToolbar>

    <LoadingBlock v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="load" />
    <EmptyState v-else-if="currentItemsLength === 0" title="没有音乐资料" description="调整关键词，或登录后创建新的专辑和歌曲。" />

    <div v-else-if="tab === 'album'" class="grid gap-3 lg:grid-cols-2">
      <MusicAlbumCard v-for="item in albums" :key="item.album_id" :item="item" />
    </div>
    <div v-else class="grid gap-3 lg:grid-cols-2">
      <MusicSongCard v-for="item in songs" :key="item.song_id" :item="item" />
    </div>

    <PaginationBar
      v-if="!loading && total > 0"
      :page="page"
      :page-size="pageSize"
      :total="total"
      :page-size-options="pageSizeOptions"
      show-page-size
      show-quick-jump
      @change="changePage"
      @page-size-change="changePageSize"
    />
  </div>
</template>
