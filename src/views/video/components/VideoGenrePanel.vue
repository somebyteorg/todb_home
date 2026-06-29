<script setup lang="ts">
  import { computed, onMounted, ref, watch } from 'vue'
  import { ArrowDown, ArrowUp, Pencil, Save } from '@lucide/vue'
  import { getGenreDict, getVideoGenre, saveVideoGenre } from '@/api'
  import type { GenreDictItem } from '@/api/types'
  import AppModal from '@/components/AppModal.vue'
  import AppButton from '@/components/AppButton.vue'
  import SectionPanel from '@/components/SectionPanel.vue'
  import StatusPill from '@/components/StatusPill.vue'
  import { useSignStore } from '@/stores/sign'

  const props = defineProps<{
    videoId: string | number
    compact?: boolean
    variant?: 'panel' | 'inline'
    canEdit?: boolean
    genreIds?: number[]
  }>()

  const sign = useSignStore()
  const dict = ref<GenreDictItem[]>([])
  const selected = ref<number[]>([])
  const draftSelected = ref<number[]>([])
  const canEdit = ref(false)
  const loading = ref(false)
  const open = ref(false)

  const draftSelectedSet = computed(() => new Set(draftSelected.value))
  const genreMap = computed(() => new Map(dict.value.map((genre) => [genre.id, genre])))
  const selectedGenres = computed(() => selected.value.map((id) => genreMap.value.get(id)).filter((genre): genre is GenreDictItem => Boolean(genre)))
  const draftSelectedGenres = computed(() => draftSelected.value.map((id) => genreMap.value.get(id)).filter((genre): genre is GenreDictItem => Boolean(genre)))
  const availableGenres = computed(() => dict.value.filter((genre) => !draftSelectedSet.value.has(genre.id)))
  const canManageGenres = computed(() => props.canEdit !== false && canEdit.value)

  async function load() {
    const dictResult = await getGenreDict()
    dict.value = dictResult

    if (props.genreIds) {
      selected.value = [...props.genreIds]
      draftSelected.value = [...props.genreIds]
      canEdit.value = props.canEdit !== false
      return
    }

    const selectionResult = await getVideoGenre(props.videoId)
    selected.value = [...selectionResult.genre_ids]
    draftSelected.value = [...selectionResult.genre_ids]
    canEdit.value = selectionResult.is_can_edit
  }

  function openEditor() {
    draftSelected.value = [...selected.value]
    open.value = true
  }

  function closeEditor() {
    draftSelected.value = [...selected.value]
    open.value = false
  }

  function toggleDraft(id: number) {
    if (draftSelectedSet.value.has(id)) {
      draftSelected.value = draftSelected.value.filter((item) => item !== id)
      return
    }

    draftSelected.value = [...draftSelected.value, id]
  }

  function removeDraft(id: number) {
    draftSelected.value = draftSelected.value.filter((item) => item !== id)
  }

  function moveSelected(index: number, offset: number) {
    const nextIndex = index + offset

    if (nextIndex < 0 || nextIndex >= draftSelected.value.length) {
      return
    }

    const next = [...draftSelected.value]
    const [item] = next.splice(index, 1)
    next.splice(nextIndex, 0, item)
    draftSelected.value = next
  }

  async function save() {
    loading.value = true

    try {
      const result = await saveVideoGenre(props.videoId, draftSelected.value)
      selected.value = [...result.genre_ids]
      draftSelected.value = [...result.genre_ids]
      open.value = false
    } finally {
      loading.value = false
    }
  }

  onMounted(() => {
    void load()
  })

  watch(
    () => props.genreIds,
    (value) => {
      if (!value) {
        return
      }

      selected.value = [...value]
      draftSelected.value = [...value]
    },
  )
</script>

<template>
  <div v-if="variant === 'inline'" class="flex min-w-0 flex-wrap items-center gap-2">
    <StatusPill v-for="genre in selectedGenres" :key="genre.id" tone="sky">{{ genre.name }}</StatusPill>
    <span v-if="!selectedGenres.length" class="text-sm text-slate-500">暂无分类</span>
    <AppButton v-if="sign.isSignedIn && canManageGenres" size="icon" variant="ghost" title="编辑分类" aria-label="编辑分类" @click="openEditor">
      <Pencil :size="15" />
    </AppButton>
  </div>

  <SectionPanel v-else title="分类">
    <template #actions>
      <AppButton v-if="sign.isSignedIn && canManageGenres" size="icon" variant="ghost" title="编辑分类" aria-label="编辑分类" @click="openEditor">
        <Pencil :size="15" />
      </AppButton>
    </template>

    <div class="flex flex-wrap gap-2">
      <StatusPill v-for="genre in selectedGenres" :key="genre.id" tone="sky">{{ genre.name }}</StatusPill>
      <span v-if="!selectedGenres.length" class="text-sm text-slate-500">暂无分类</span>
    </div>
  </SectionPanel>

  <AppModal :open="open" title="编辑分类" description="从左侧选择分类，右侧显示已选分类。" size="lg" @close="closeEditor">
    <div class="grid gap-4">
      <div v-if="dict.length" class="grid gap-4 md:grid-cols-2">
        <div class="rounded-md border border-slate-200">
          <div class="border-b border-slate-100 px-3 py-2 text-xs font-semibold text-slate-500">可选分类</div>
          <div class="max-h-80 overflow-auto p-2">
            <button
              v-for="genre in availableGenres"
              :key="genre.id"
              type="button"
              class="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-slate-50"
              @click="toggleDraft(genre.id)"
            >
              {{ genre.name }}
              <span class="text-xs text-sky-600">选择</span>
            </button>
            <p v-if="!availableGenres.length" class="px-3 py-6 text-center text-sm text-slate-500">分类都已选中。</p>
          </div>
        </div>
        <div class="rounded-md border border-sky-200 bg-sky-50/50">
          <div class="border-b border-sky-100 px-3 py-2 text-xs font-semibold text-sky-700">已选分类</div>
          <div class="max-h-80 overflow-auto p-2">
            <div
              v-for="(genre, index) in draftSelectedGenres"
              :key="genre.id"
              class="flex w-full items-center justify-between gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-slate-900 hover:bg-white"
            >
              <button type="button" class="min-w-0 flex-1 truncate text-left" @click="removeDraft(genre.id)">
                {{ genre.name }}
              </button>
              <span class="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  class="inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                  :disabled="index === 0"
                  title="上移"
                  @click="moveSelected(index, -1)"
                >
                  <ArrowUp :size="13" />
                </button>
                <button
                  type="button"
                  class="inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                  :disabled="index === draftSelectedGenres.length - 1"
                  title="下移"
                  @click="moveSelected(index, 1)"
                >
                  <ArrowDown :size="13" />
                </button>
                <button type="button" class="ml-1 text-xs text-rose-600 hover:text-rose-700" @click="removeDraft(genre.id)">移除</button>
              </span>
            </div>
            <p v-if="!draftSelectedGenres.length" class="px-3 py-6 text-center text-sm text-slate-500">还没有选择分类。</p>
          </div>
        </div>
      </div>
      <StatusPill v-else>暂无可选分类</StatusPill>
      <div class="flex justify-end gap-2">
        <AppButton variant="ghost" @click="closeEditor">取消</AppButton>
        <AppButton variant="primary" :disabled="loading" @click="save">
          <Save :size="15" />
          保存分类
        </AppButton>
      </div>
    </div>
  </AppModal>
</template>
