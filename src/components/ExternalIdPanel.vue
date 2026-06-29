<script setup lang="ts">
  import { computed, reactive, ref } from 'vue'
  import { ExternalLink, Plus, RefreshCw, Trash2, Waypoints } from '@lucide/vue'
  import { deleteExternalId, getExternalIds, saveExternalId } from '@/api'
  import type { ExternalIdItem } from '@/api/types'
  import AppButton from '@/components/AppButton.vue'
  import AppModal from '@/components/AppModal.vue'
  import AppTooltip from '@/components/AppTooltip.vue'
  import ClearableInput from '@/components/ClearableInput.vue'
  import CopyButton from '@/components/CopyButton.vue'
  import FormField from '@/components/FormField.vue'
  import SearchableSelect from '@/components/SearchableSelect.vue'
  import StatusPill from '@/components/StatusPill.vue'
  import { useConfirm } from '@/composables/confirm'
  import { canManageResource } from '@/composables/resourceAccess'
  import { externalIdType, tmdbSyncPayloadFromExternalId, useTmdbSync } from '@/composables/tmdbSync'
  import type { RelationType } from '@/config/relation'
  import { useSignStore } from '@/stores/sign'

  const platformLabels: Record<string, string> = {
    homepage: '主页',
    tmdb_id_tv: 'TMDB 电视',
    tmdb_id_movie: 'TMDB 电影',
    imdb_id_tt: 'IMDb',
    douban: '豆瓣',
    // facebook: 'Facebook',
    // instagram: 'Instagram',
    // twitter: 'Twitter',
    // youtube: 'YouTube',
  }

  const platformOptions = [
    { value: 'homepage', label: '主页' },
    // { value: 'facebook', label: 'Facebook' },
    // { value: 'instagram', label: 'Instagram' },
    // { value: 'twitter', label: 'Twitter' },
    // { value: 'youtube', label: 'YouTube' },
    { value: 'tmdb_id_tv', label: 'TMDB 电视' },
    { value: 'tmdb_id_movie', label: 'TMDB 电影' },
    { value: 'imdb_id_tt', label: 'IMDb' },
    { value: 'douban', label: '豆瓣' },
  ]

  const props = withDefaults(
    defineProps<{
      relationType: RelationType
      relationId: string | number
      canEdit?: boolean
      readonly?: boolean
    }>(),
    {
      canEdit: false,
      readonly: false,
    },
  )

  const sign = useSignStore()
  const { confirm } = useConfirm()
  const open = ref(false)
  const loading = ref(false)
  const saving = ref(false)
  const syncingId = ref<number | null>(null)
  const tmdbSync = useTmdbSync()
  const error = ref('')
  const items = ref<ExternalIdItem[]>([])
  const form = reactive({
    platform: 'homepage',
    value: null as string | null,
  })

  const canManage = computed(() => props.canEdit !== false && !props.readonly)
  const availablePlatformOptions = computed(() => {
    const usedPlatforms = new Set(items.value.map((item) => externalType(item)))
    return platformOptions.filter((option) => !usedPlatforms.has(option.value))
  })

  function externalType(item: ExternalIdItem) {
    return externalIdType(item)
  }

  function platformLabel(platform: string) {
    return platformLabels[platform] || platform
  }

  function externalUrl(item: ExternalIdItem) {
    const type = externalType(item)

    if (type === 'homepage' || type === 'douban') {
      return item.value.startsWith('http') ? item.value : ''
    }

    if (type === 'tmdb_id_tv') {
      return `https://www.themoviedb.org/tv/${item.value}`
    }

    if (type === 'tmdb_id_movie') {
      return `https://www.themoviedb.org/movie/${item.value}`
    }

    if (type === 'imdb_id_tt') {
      return `https://www.imdb.com/title/${item.value}/`
    }

    if (type === 'facebook') {
      return item.value.startsWith('http') ? item.value : `https://www.facebook.com/${item.value}`
    }

    if (type === 'instagram') {
      return item.value.startsWith('http') ? item.value : `https://www.instagram.com/${item.value}`
    }

    if (type === 'twitter') {
      return item.value.startsWith('http') ? item.value : `https://twitter.com/${item.value}`
    }

    if (type === 'youtube') {
      return item.value.startsWith('http') ? item.value : `https://www.youtube.com/${item.value}`
    }

    return ''
  }

  function canSyncTmdb(item: ExternalIdItem) {
    return canManage.value && sign.hasRoles && Boolean(tmdbSyncPayloadFromExternalId(item))
  }

  function canRemove(item: ExternalIdItem) {
    return canManageResource(item, canManage.value, sign)
  }

  function validate(platform: string, value: string | null) {
    const normalized = String(value || '').trim()

    if (!availablePlatformOptions.value.some((option) => option.value === platform)) {
      return '请选择可添加的平台。'
    }

    if (!normalized) {
      return '请填写外部关联。'
    }

    if ((platform === 'homepage' || platform === 'douban') && !/^https?:\/\/\S+$/i.test(normalized)) {
      return '请填写有效的 URL 地址。'
    }

    if ((platform === 'tmdb_id_tv' || platform === 'tmdb_id_movie') && !/^[1-9]\d*$/.test(normalized)) {
      return 'TMDB ID 需要填写正整数。'
    }

    if (platform === 'imdb_id_tt' && !/^tt\d+$/.test(normalized)) {
      return 'IMDb ID 需要填写 tt 开头的数字。'
    }

    return ''
  }

  async function load() {
    loading.value = true
    error.value = ''

    try {
      items.value = await getExternalIds(props.relationType, props.relationId)
      syncPlatform()
    } catch (err) {
      error.value = err instanceof Error ? err.message : '外部关联加载失败。'
    } finally {
      loading.value = false
    }
  }

  function resetForm() {
    syncPlatform()
    form.value = null
    error.value = ''
  }

  function syncPlatform() {
    if (!availablePlatformOptions.value.some((option) => option.value === form.platform)) {
      form.platform = String(availablePlatformOptions.value[0]?.value || '')
    }
  }

  async function save() {
    const validationError = validate(form.platform, form.value)

    if (validationError) {
      error.value = validationError
      return
    }

    saving.value = true
    error.value = ''

    try {
      await saveExternalId({
        relation_type: props.relationType,
        relation_id: props.relationId,
        platform: form.platform,
        value: String(form.value || '').trim(),
      })
      resetForm()
      await load()
    } catch (err) {
      error.value = err instanceof Error ? err.message : '保存失败，请稍后重试。'
    } finally {
      saving.value = false
    }
  }

  async function remove(item: ExternalIdItem) {
    const type = externalType(item)
    const ok = await confirm({
      title: '删除外部关联',
      message: `确定删除 ${platformLabel(type)} 的外部关联吗？`,
      confirmText: '删除',
      tone: 'danger',
    })

    if (!ok) {
      return
    }

    saving.value = true
    error.value = ''

    try {
      await deleteExternalId(item.external_id)
      await load()
    } catch (err) {
      error.value = err instanceof Error ? err.message : '删除失败，请稍后重试。'
    } finally {
      saving.value = false
    }
  }

  async function syncTmdb(item: ExternalIdItem) {
    const payload = tmdbSyncPayloadFromExternalId(item)

    if (!payload) {
      return
    }

    syncingId.value = item.external_id
    error.value = ''

    try {
      await tmdbSync.submit(payload)
      error.value = tmdbSync.error.value
    } finally {
      syncingId.value = null
    }
  }

  function openPanel() {
    syncPlatform()
    open.value = true
    void load()
  }
</script>

<template>
  <AppTooltip text="外部关联" side="bottom">
    <template #trigger>
      <AppButton size="icon" class="shadow-sm" aria-label="外部关联" @click="openPanel">
        <Waypoints :size="16" />
      </AppButton>
    </template>
  </AppTooltip>

  <AppModal :open="open" title="外部关联" description="维护当前资料与外部平台之间的关联。" size="lg" height="tall" @close="open = false">
    <div class="grid gap-4">
      <div v-if="canManage && !loading && availablePlatformOptions.length" class="grid gap-4 rounded-md border border-slate-200 bg-slate-50 p-4">
        <div class="grid gap-4 sm:grid-cols-[14rem_1fr]">
          <FormField label="平台" required>
            <SearchableSelect v-model="form.platform" :options="availablePlatformOptions" :clearable="false" />
          </FormField>
          <FormField label="关联值" required>
            <ClearableInput v-model="form.value" required placeholder="填写外部平台 ID 或 URL" />
          </FormField>
        </div>
        <div class="flex justify-end gap-2">
          <AppButton variant="primary" :disabled="saving" @click="save">
            <Plus :size="15" />
            新增外部关联
          </AppButton>
        </div>
      </div>
      <p v-else-if="canManage && !loading" class="rounded-md border border-dashed border-slate-200 bg-white p-4 text-center text-sm text-slate-500">已添加全部支持的平台。</p>

      <p v-if="error" class="rounded-md border border-rose-100 bg-rose-50 px-3 py-2 text-sm text-rose-700">{{ error }}</p>

      <div v-if="loading" class="rounded-md border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">正在加载外部关联</div>
      <div v-else-if="items.length" class="overflow-hidden rounded-md border border-slate-200">
        <div v-for="item in items" :key="item.external_id" class="flex flex-wrap items-center gap-3 border-b border-slate-100 px-3 py-2 last:border-b-0">
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-sm font-semibold text-slate-900">{{ platformLabel(externalType(item)) }}</span>
              <StatusPill v-if="sign.isSignedIn && item.is_lock" tone="rose">锁定</StatusPill>
            </div>
            <div class="mt-1 truncate text-sm text-slate-500">{{ item.value }}</div>
          </div>
          <div class="flex shrink-0 items-center gap-2">
            <AppButton v-if="canSyncTmdb(item)" size="sm" variant="ghost" :disabled="syncingId === item.external_id" @click="syncTmdb(item)">
              <RefreshCw :size="14" />
              同步
            </AppButton>
            <CopyButton :text="item.value" label="复制" copied-label="已复制" variant="ghost" />
            <a
              v-if="externalUrl(item)"
              :href="externalUrl(item)"
              target="_blank"
              rel="noreferrer"
              class="inline-flex h-8 items-center justify-center gap-1 rounded-md border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <ExternalLink :size="14" />
              打开
            </a>
            <AppButton v-if="canRemove(item)" size="sm" variant="danger" :disabled="saving" @click="remove(item)">
              <Trash2 :size="14" />
              删除
            </AppButton>
          </div>
        </div>
      </div>
      <p v-else class="rounded-md border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500">暂无外部关联。</p>
    </div>
  </AppModal>
</template>
