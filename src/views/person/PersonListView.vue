<script setup lang="ts">
  import { computed, onActivated, onMounted, ref, watch } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { Plus, Users, Waypoints } from '@lucide/vue'
  import { getExternalPeople, getPeople, setExternalPersonRelation } from '@/api'
  import type { ExternalPersonItem, PersonListItem } from '@/api/types'
  import AppButton from '@/components/AppButton.vue'
  import ClearableInput from '@/components/ClearableInput.vue'
  import EmptyState from '@/components/EmptyState.vue'
  import ErrorState from '@/components/ErrorState.vue'
  import LoadingBlock from '@/components/LoadingBlock.vue'
  import PageHeader from '@/components/PageHeader.vue'
  import PaginationBar from '@/components/PaginationBar.vue'
  import SearchableSelect from '@/components/SearchableSelect.vue'
  import SearchToolbar from '@/components/SearchToolbar.vue'
  import { useConfirm } from '@/composables/confirm'
  import { defaultPageSize, normalizePage, normalizePageSize, pageSizeOptions } from '@/composables/pagination'
  import { externalPersonTypes, externalRelationOptions, personKindOptions } from '@/dict/person'
  import { useSignStore } from '@/stores/sign'
  import PersonExternalCard from '@/views/person/components/PersonExternalCard.vue'
  import PersonExternalRelationModal from '@/views/person/components/PersonExternalRelationModal.vue'
  import PersonInternalCard from '@/views/person/components/PersonInternalCard.vue'

  type PersonMode = 'internal' | 'external'

  const route = useRoute()
  const router = useRouter()
  const sign = useSignStore()
  const { confirm } = useConfirm()
  const mode = ref<PersonMode>('internal')
  const keyword = ref('')
  const isVirtual = ref('')
  const externalType = ref(externalPersonTypes[0]?.value || 'tmdb')
  const externalRelationId = ref('')
  const externalRelationState = ref('')
  const page = ref(1)
  const pageSize = ref(defaultPageSize)
  const total = ref(0)
  const internalItems = ref<PersonListItem[]>([])
  const externalItems = ref<ExternalPersonItem[]>([])
  const loading = ref(false)
  const error = ref('')
  const lastLoadedFullPath = ref('')
  const relationExternal = ref<ExternalPersonItem | null>(null)
  const relationExternalType = ref(externalType.value)
  const canManageExternal = computed(() => sign.isSignedIn)

  function syncFromRoute() {
    mode.value = route.query.source === 'external' ? 'external' : 'internal'
    keyword.value = typeof route.query.q === 'string' ? route.query.q : ''
    page.value = normalizePage(route.query.page)
    pageSize.value = normalizePageSize(route.query.page_size)

    if (mode.value === 'external') {
      externalType.value = typeof route.query.platform === 'string' ? route.query.platform : externalPersonTypes[0]?.value || 'tmdb'
      externalRelationId.value = typeof route.query.id === 'string' ? route.query.id : ''
      externalRelationState.value = typeof route.query.relation === 'string' ? route.query.relation : ''
      isVirtual.value = ''
      return
    }

    isVirtual.value = typeof route.query.virtual === 'string' ? route.query.virtual : ''
    externalRelationId.value = ''
    externalRelationState.value = ''
  }

  function isCurrentListRoute() {
    return route.path === '/person'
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
      if (mode.value === 'external') {
        const result = await getExternalPeople({
          type: externalType.value,
          relation_name: keyword.value,
          relation_id: externalRelationId.value,
          is_relation: externalRelationState.value,
          page: page.value,
          page_size: pageSize.value,
        })
        externalItems.value = result.items
        total.value = result.total
        return
      }

      const result = await getPeople({ name: keyword.value, is_virtual: isVirtual.value, page: page.value, page_size: pageSize.value })
      internalItems.value = result.items
      total.value = result.total
    } catch (err) {
      error.value = err instanceof Error ? err.message : '资料加载失败'
    } finally {
      loading.value = false
    }
  }

  async function pushQuery() {
    await router.push({
      path: '/person',
      query:
        mode.value === 'external'
          ? {
              source: 'external',
              platform: externalType.value || undefined,
              q: keyword.value || undefined,
              id: externalRelationId.value || undefined,
              relation: externalRelationState.value || undefined,
              page: page.value > 1 ? String(page.value) : undefined,
              page_size: pageSize.value !== defaultPageSize ? String(pageSize.value) : undefined,
            }
          : {
              q: keyword.value || undefined,
              virtual: isVirtual.value || undefined,
              page: page.value > 1 ? String(page.value) : undefined,
              page_size: pageSize.value !== defaultPageSize ? String(pageSize.value) : undefined,
            },
    })
  }

  async function switchMode(nextMode: PersonMode) {
    if (mode.value === nextMode) {
      return
    }

    mode.value = nextMode
    keyword.value = ''
    isVirtual.value = ''
    externalRelationId.value = ''
    externalRelationState.value = ''
    page.value = 1
    pageSize.value = defaultPageSize
    await pushQuery()
  }

  async function search() {
    page.value = 1
    await pushQuery()
  }

  async function reset() {
    keyword.value = ''
    isVirtual.value = ''
    externalRelationId.value = ''
    externalRelationState.value = ''
    page.value = 1
    pageSize.value = defaultPageSize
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

  function openRelation(item: ExternalPersonItem, sourceType: string) {
    relationExternal.value = item
    relationExternalType.value = sourceType
  }

  function updateExternalItem(relationId: string | number, patch: Partial<ExternalPersonItem>) {
    externalItems.value = externalItems.value.map((item) => (item.relation_id === relationId ? { ...item, ...patch } : item))
  }

  function removeExternalItem(relationId: string | number) {
    externalItems.value = externalItems.value.filter((item) => item.relation_id !== relationId)
    total.value = Math.max(0, total.value - 1)
  }

  function relationSaved(payload: { relationId: string | number; personId: number }) {
    relationExternal.value = null

    if (mode.value !== 'external') {
      return
    }

    if (externalRelationState.value === '0') {
      removeExternalItem(payload.relationId)
      return
    }

    updateExternalItem(payload.relationId, { person_id: payload.personId })
  }

  async function unlinkExternal(item: ExternalPersonItem, sourceType: string) {
    if (!item.person_id) {
      return
    }

    const ok = await confirm({
      title: '取消外部关联',
      message: `确定取消外部人员“${item.name}”与当前内部资料的关联吗？`,
      confirmText: '取消关联',
      tone: 'danger',
    })

    if (!ok) {
      return
    }

    try {
      await setExternalPersonRelation({ type: sourceType, relation_id: item.relation_id, person_id: null })

      if (externalRelationState.value === '1') {
        removeExternalItem(item.relation_id)
        return
      }

      updateExternalItem(item.relation_id, { person_id: null })
    } catch (err) {
      error.value = err instanceof Error ? err.message : '取消关联失败，请稍后重试。'
    }
  }

  watch(
    () => route.fullPath,
    () => {
      void loadCurrentRoute()
    },
  )

  watch([externalType, externalRelationState], () => {
    if (mode.value === 'external') {
      page.value = 1
      void pushQuery()
    }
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
    <PageHeader title="人员" :description="mode === 'external' ? '查看外部平台里的人物资料，找到后可以连到内部人员。' : '维护内部人员资料，可用于视频、音乐等内容引用。'">
      <template #actions>
        <AppButton v-if="sign.hasRoles" to="/person/new" variant="primary">
          <Plus :size="16" />
          新建人员
        </AppButton>
      </template>
    </PageHeader>

    <SearchToolbar v-model="keyword" :placeholder="mode === 'internal' ? '搜索内部人员姓名' : '按平台里的姓名搜索'" @submit="search" @reset="reset">
      <template #leading>
        <div class="inline-flex rounded-lg border border-slate-200 bg-white p-1">
          <button
            type="button"
            class="inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition"
            :class="mode === 'internal' ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'"
            @click="switchMode('internal')"
          >
            <Users :size="15" />
            内部人员
          </button>
          <button
            type="button"
            class="inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition"
            :class="mode === 'external' ? 'bg-sky-50 text-sky-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'"
            @click="switchMode('external')"
          >
            <Waypoints :size="15" />
            外部人员
          </button>
        </div>
      </template>

      <template #filters>
        <SearchableSelect v-if="mode === 'internal'" v-model="isVirtual" :options="personKindOptions" :clearable="false" />
        <template v-else>
          <SearchableSelect v-model="externalType" :options="externalPersonTypes" :clearable="false" :searchable="false" />
          <ClearableInput v-model="externalRelationId" class="w-44" placeholder="平台里的编号" />
          <SearchableSelect v-model="externalRelationState" :options="externalRelationOptions" :clearable="false" :searchable="false" />
        </template>
      </template>
    </SearchToolbar>

    <LoadingBlock v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="load" />

    <template v-else-if="mode === 'internal'">
      <EmptyState v-if="internalItems.length === 0" title="没有内部人员" description="调整搜索条件，或登录后创建新的内部人员资料。" />
      <div v-else class="grid gap-3 lg:grid-cols-2">
        <PersonInternalCard v-for="item in internalItems" :key="item.person_id" :item="item" />
      </div>
    </template>

    <template v-else>
      <EmptyState v-if="externalItems.length === 0" title="没找到人物" description="换个平台、姓名、编号或关联状态后再试。" />
      <div v-else class="grid gap-3 lg:grid-cols-2">
        <PersonExternalCard
          v-for="item in externalItems"
          :key="`${externalType}-${item.relation_id}`"
          :item="item"
          :source-type="externalType"
          :can-edit="canManageExternal"
          @link="openRelation($event, externalType)"
          @unlink="unlinkExternal($event, externalType)"
        />
      </div>
    </template>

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

    <PersonExternalRelationModal :open="Boolean(relationExternal)" :item="relationExternal" :source-type="relationExternalType" @close="relationExternal = null" @saved="relationSaved" />
  </div>
</template>
