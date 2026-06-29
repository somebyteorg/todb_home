<script setup lang="ts">
  import { computed, onActivated, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { Plus, RefreshCw } from '@lucide/vue'
  import { useThrottleFn } from '@vueuse/core'
  import { getVideos } from '@/api'
  import type { VideoListItem } from '@/api/types'
  import AppButton from '@/components/AppButton.vue'
  import EmptyState from '@/components/EmptyState.vue'
  import ErrorState from '@/components/ErrorState.vue'
  import LoadingBlock from '@/components/LoadingBlock.vue'
  import PageHeader from '@/components/PageHeader.vue'
  import PaginationBar from '@/components/PaginationBar.vue'
  import SearchableSelect from '@/components/SearchableSelect.vue'
  import SearchToolbar from '@/components/SearchToolbar.vue'
  import { defaultPageSize, normalizePage, normalizePageSize, pageSizeOptions } from '@/composables/pagination'
  import VideoCardGrid from '@/views/video/components/VideoCardGrid.vue'
  import VideoTmdbSyncModal from '@/views/video/components/VideoTmdbSyncModal.vue'
  import { videoStatuses, videoTypes } from '@/dict/video'
  import { useSignStore } from '@/stores/sign'

  const route = useRoute()
  const router = useRouter()
  const sign = useSignStore()

  const keyword = ref('')
  const videoType = ref('')
  const status = ref('')
  const sortBy = ref('updated_at')
  const sortOrder = ref('desc')
  const page = ref(1)
  const pageSize = ref(defaultPageSize)
  const total = ref(0)
  const items = ref<VideoListItem[]>([])
  const loading = ref(false)
  const error = ref('')
  const syncingFromRoute = ref(false)
  const lastLoadedFullPath = ref('')
  const syncModalOpen = ref(false)
  const videoTypeFilterOptions = [{ value: '', label: '全部类型' }, ...videoTypes.map((item) => ({ value: item.value, label: item.label }))]
  const videoStatusFilterOptions = [{ value: '', label: '全部状态' }, ...videoStatuses.map((item) => ({ value: item.value, label: item.label }))]
  const sortByOptions = [
    { value: 'updated_at', label: '更新时间' },
    { value: 'date_air', label: '上映时间' },
    { value: 'vote_average', label: '评分' },
  ]
  const sortOrderOptions = [
    { value: 'desc', label: '降序' },
    { value: 'asc', label: '升序' },
  ]

  const queryForRoute = computed(() => ({
    q: keyword.value || undefined,
    type: videoType.value || undefined,
    status: status.value || undefined,
    sort: sortBy.value !== 'updated_at' ? sortBy.value : undefined,
    order: sortOrder.value !== 'desc' ? sortOrder.value : undefined,
    page: page.value > 1 ? String(page.value) : undefined,
    page_size: pageSize.value !== defaultPageSize ? String(pageSize.value) : undefined,
  }))

  function syncFromRoute() {
    keyword.value = typeof route.query.q === 'string' ? route.query.q : ''
    videoType.value = typeof route.query.type === 'string' ? route.query.type : ''
    status.value = typeof route.query.status === 'string' ? route.query.status : ''
    sortBy.value = typeof route.query.sort === 'string' ? route.query.sort : 'updated_at'
    sortOrder.value = typeof route.query.order === 'string' ? route.query.order : 'desc'
    page.value = normalizePage(route.query.page)
    pageSize.value = normalizePageSize(route.query.page_size)
  }

  function isCurrentListRoute() {
    return route.path === '/video'
  }

  async function loadCurrentRoute() {
    if (!isCurrentListRoute() || route.fullPath === lastLoadedFullPath.value) {
      return
    }

    lastLoadedFullPath.value = route.fullPath
    syncingFromRoute.value = true
    syncFromRoute()
    syncingFromRoute.value = false
    await load()
  }

  async function load() {
    loading.value = true
    error.value = ''

    try {
      const result = await getVideos({
        title: keyword.value,
        video_type: videoType.value,
        status: status.value,
        sort_by: sortBy.value,
        sort_order: sortOrder.value,
        page: page.value,
        page_size: pageSize.value,
      })

      items.value = result.items
      total.value = result.total
    } catch (err) {
      error.value = err instanceof Error ? err.message : '请求失败'
    } finally {
      loading.value = false
    }
  }

  async function applyQuery() {
    page.value = 1
    await router.push({ path: '/video', query: queryForRoute.value })
  }

  const applyQueryThrottled = useThrottleFn(() => {
    void applyQuery()
  }, 1000)

  async function reset() {
    keyword.value = ''
    videoType.value = ''
    status.value = ''
    sortBy.value = 'updated_at'
    sortOrder.value = 'desc'
    page.value = 1
    pageSize.value = defaultPageSize
    await router.push('/video')
  }

  async function changePage(nextPage: number) {
    page.value = nextPage
    await router.push({ path: '/video', query: queryForRoute.value })
  }

  async function changePageSize(nextPageSize: number) {
    pageSize.value = nextPageSize
    page.value = 1
    await router.push({ path: '/video', query: queryForRoute.value })
  }

  function openSyncModal() {
    syncModalOpen.value = true
  }

  watch(
    () => route.fullPath,
    () => {
      void loadCurrentRoute()
    },
  )

  watch(keyword, () => {
    if (syncingFromRoute.value) {
      return
    }

    applyQueryThrottled()
  })

  watch([videoType, status, sortBy, sortOrder], () => {
    if (syncingFromRoute.value) {
      return
    }

    void applyQuery()
  })

  onMounted(() => {
    void loadCurrentRoute()
  })

  onActivated(() => {
    void loadCurrentRoute()
  })
</script>

<template>
  <div class="grid gap-5">
    <PageHeader title="视频" description="浏览电影和剧集资料，按类型、状态、评分或更新时间筛选。">
      <template #actions>
        <AppButton v-if="sign.hasRoles" variant="secondary" @click="openSyncModal">
          <RefreshCw :size="16" />
          同步外部视频
        </AppButton>
        <AppButton v-if="sign.hasRoles" to="/video/new" variant="primary">
          <Plus :size="16" />
          新建视频
        </AppButton>
      </template>
    </PageHeader>

    <SearchToolbar v-model="keyword" placeholder="搜索视频标题" @submit="applyQuery" @reset="reset">
      <template #filters>
        <SearchableSelect v-model="videoType" :options="videoTypeFilterOptions" :clearable="false" />
        <SearchableSelect v-model="status" :options="videoStatusFilterOptions" :clearable="false" :searchable="false" />
        <SearchableSelect v-model="sortBy" :options="sortByOptions" :clearable="false" />
        <SearchableSelect v-model="sortOrder" :options="sortOrderOptions" :clearable="false" />
      </template>
    </SearchToolbar>

    <LoadingBlock v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="load" />
    <EmptyState v-else-if="items.length === 0" title="没有视频资料" description="调整筛选条件，或登录后创建新视频条目。" />

    <VideoCardGrid v-else :items="items" />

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

    <VideoTmdbSyncModal :open="syncModalOpen" @close="syncModalOpen = false" />
  </div>
</template>
