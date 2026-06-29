<script setup lang="ts">
  import { computed, onMounted, reactive, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { ArrowLeft, Plus, Search, Trash2, X } from '@lucide/vue'
  import { deletePerson, getExternalPeople, getPerson, savePerson, setExternalPersonRelation } from '@/api'
  import type { PersonPayload } from '@/api'
  import type { ExternalPersonItem } from '@/api/types'
  import AppButton from '@/components/AppButton.vue'
  import AppImage from '@/components/AppImage.vue'
  import ClearableInput from '@/components/ClearableInput.vue'
  import ErrorState from '@/components/ErrorState.vue'
  import FormField from '@/components/FormField.vue'
  import ImageUploadField from '@/components/ImageUploadField.vue'
  import SaveBar from '@/components/SaveBar.vue'
  import SearchableSelect from '@/components/SearchableSelect.vue'
  import SectionPanel from '@/components/SectionPanel.vue'
  import { useConfirm } from '@/composables/confirm'
  import { asCsv, parseCsv } from '@/composables/format'
  import { canManageContainer } from '@/composables/resourceAccess'
  import { externalPersonTypeLabel, externalPersonTypes, genderLabel, genderOptions } from '@/dict/person'
  import { useSignStore } from '@/stores/sign'

  type ImportFieldKey =
    'name' | 'original_name' | 'aliases' | 'tagline' | 'biography' | 'birthday' | 'deathday' | 'gender' | 'homepage' | 'birthplace' | 'is_virtual' | 'is_adult' | 'image_profile' | 'image_backdrop'

  type ExternalPersonSource = {
    sourceType: string
    item: ExternalPersonItem
    pending?: boolean
  }

  type ImportField = {
    key: ImportFieldKey
    label: string
  }

  const route = useRoute()
  const router = useRouter()
  const sign = useSignStore()
  const { confirm } = useConfirm()
  const isNew = computed(() => route.path.endsWith('/new'))
  const pageTitle = computed(() => (isNew.value ? '新建内部人员' : '编辑内部人员'))
  const backTo = computed(() => (isNew.value ? '/person' : `/person/${form.person_id}`))
  const loading = ref(false)
  const saving = ref(false)
  const loadError = ref('')
  const saveError = ref('')
  const canEdit = ref(true)
  const aliases = ref('')
  const externalSources = ref<ExternalPersonSource[]>([])
  const externalLoading = ref(false)
  const externalError = ref('')
  const externalSearchType = ref(externalPersonTypes[0]?.value || 'tmdb')
  const externalSearchKeyword = ref('')
  const externalSearchRelationId = ref('')
  const externalSearchResults = ref<ExternalPersonItem[]>([])
  const externalSearching = ref(false)
  const selectedExternalKey = ref('')

  const importFields: ImportField[] = [
    { key: 'name', label: '姓名' },
    { key: 'original_name', label: '原名' },
    { key: 'aliases', label: '别名' },
    { key: 'gender', label: '性别' },
    { key: 'birthday', label: '出生日期' },
    { key: 'deathday', label: '去世日期' },
    { key: 'birthplace', label: '出生地' },
    { key: 'tagline', label: '标语' },
    { key: 'biography', label: '传记' },
    { key: 'homepage', label: '主页地址' },
    { key: 'is_virtual', label: '虚拟人物' },
    { key: 'is_adult', label: '成人内容' },
    { key: 'image_profile', label: '头像' },
    { key: 'image_backdrop', label: '背景图' },
  ]

  const form = reactive<PersonPayload>({
    person_id: null,
    name: '',
    original_name: null,
    also_known_as: [],
    tagline: null,
    biography: null,
    birthday: '',
    deathday: null,
    gender: 'unknow',
    homepage: null,
    birthplace: '',
    is_virtual: false,
    is_adult: false,
    image_profile: null,
    image_backdrop: null,
  })

  function nullable(value: string | null | undefined) {
    return value?.trim() ? value.trim() : null
  }

  function errorMessage(err: unknown, fallback: string) {
    return err instanceof Error ? err.message : fallback
  }

  function sourceKey(source: ExternalPersonSource) {
    return `${source.sourceType}-${source.item.relation_id}`
  }

  function sourceTitle(source: ExternalPersonSource) {
    return `${externalPersonTypeLabel(source.sourceType)} · ${source.item.name}`
  }

  function normalizeString(value: unknown) {
    return typeof value === 'string' && value.trim() ? value.trim() : ''
  }

  function normalizeBoolean(value: unknown) {
    if (value === null || value === undefined || value === '') {
      return null
    }

    if (value === true || value === 1 || value === '1') {
      return true
    }

    if (value === false || value === 0 || value === '0') {
      return false
    }

    return null
  }

  function normalizeAliases(value: unknown) {
    if (Array.isArray(value)) {
      return value.map((item) => String(item).trim()).filter(Boolean)
    }

    if (typeof value === 'string' && value.trim()) {
      return parseCsv(value)
    }

    return []
  }

  function fieldRawValue(field: ImportFieldKey, source: ExternalPersonSource | 'internal') {
    const target = source === 'internal' ? form : source.item

    if (field === 'aliases') {
      return source === 'internal' ? parseCsv(aliases.value) : normalizeAliases(target.also_known_as)
    }

    return target[field as keyof typeof target]
  }

  function hasFieldValue(field: ImportFieldKey, source: ExternalPersonSource | 'internal') {
    const value = fieldRawValue(field, source)

    if (field === 'is_virtual' || field === 'is_adult') {
      return normalizeBoolean(value) !== null
    }

    if (Array.isArray(value)) {
      return value.length > 0
    }

    return value !== null && value !== undefined && String(value).trim() !== ''
  }

  function fieldDisplayValue(field: ImportFieldKey, source: ExternalPersonSource | 'internal') {
    const value = fieldRawValue(field, source)

    if (field === 'gender') {
      return genderLabel(String(value || '')) || ''
    }

    if (field === 'is_virtual' || field === 'is_adult') {
      const boolValue = normalizeBoolean(value)

      if (boolValue === null) {
        return ''
      }

      if (field === 'is_virtual') {
        return boolValue ? '虚拟人物' : '真人'
      }

      return boolValue ? '包含成人内容' : '不包含成人内容'
    }

    if (field === 'aliases') {
      return Array.isArray(value) ? value.join(' / ') : ''
    }

    return normalizeString(value)
  }

  function fieldSourceLabel(source: ExternalPersonSource | 'internal') {
    return source === 'internal' ? '当前填写' : sourceTitle(source)
  }

  function candidateSources(field: ImportFieldKey) {
    return (['internal', ...externalSources.value] as Array<ExternalPersonSource | 'internal'>).filter((source) => hasFieldValue(field, source))
  }

  function applyField(field: ImportFieldKey, source: ExternalPersonSource | 'internal') {
    const value = fieldRawValue(field, source)

    if (field === 'aliases') {
      aliases.value = asCsv(normalizeAliases(value))
      return
    }

    if (field === 'is_virtual' || field === 'is_adult') {
      const boolValue = normalizeBoolean(value)

      if (boolValue !== null) {
        form[field] = boolValue
      }

      return
    }

    if (field === 'gender') {
      form.gender = normalizeString(value) || 'unknow'
      return
    }

    if (field === 'name') {
      form.name = normalizeString(value)
      return
    }

    if (field === 'birthplace') {
      form.birthplace = normalizeString(value)
      return
    }

    if (field === 'birthday') {
      form.birthday = normalizeString(value)
      return
    }

    form[field] = normalizeString(value) || null
  }

  function applyAllFromSource(source: ExternalPersonSource) {
    for (const field of importFields) {
      if (hasFieldValue(field.key, source)) {
        applyField(field.key, source)
      }
    }
  }

  function chooseExternalSource(source: ExternalPersonSource) {
    selectedExternalKey.value = sourceKey(source)
    applyAllFromSource(source)
  }

  function removeExternalSource(source: ExternalPersonSource) {
    const key = sourceKey(source)
    externalSources.value = externalSources.value.filter((entry) => sourceKey(entry) !== key)

    if (selectedExternalKey.value === key) {
      selectedExternalKey.value = ''
    }
  }

  async function loadExternalSources(personId: string | number) {
    externalLoading.value = true
    externalError.value = ''

    try {
      const results = await Promise.all(
        externalPersonTypes.map(async (type) => ({
          sourceType: type.value,
          result: await getExternalPeople({ type: type.value, person_id: personId, page_size: 50 }),
        })),
      )
      externalSources.value = results.flatMap((entry) => entry.result.items.map((item) => ({ sourceType: entry.sourceType, item })))

      if (selectedExternalKey.value && !externalSources.value.some((source) => sourceKey(source) === selectedExternalKey.value)) {
        selectedExternalKey.value = ''
      }
    } catch (err) {
      externalError.value = errorMessage(err, '外部资料加载失败。')
    } finally {
      externalLoading.value = false
    }
  }

  async function searchExternalSources() {
    if (!externalSearchKeyword.value && !externalSearchRelationId.value) {
      externalError.value = '请填写外部姓名或平台编号后再搜索。'
      return
    }

    externalSearching.value = true
    externalError.value = ''

    try {
      const result = await getExternalPeople({
        type: externalSearchType.value,
        relation_name: externalSearchKeyword.value,
        relation_id: externalSearchRelationId.value,
        is_relation: isNew.value ? '0' : '',
        page_size: 10,
      })
      externalSearchResults.value = result.items
    } catch (err) {
      externalError.value = errorMessage(err, '外部资料搜索失败。')
    } finally {
      externalSearching.value = false
    }
  }

  function selectExternalSource(item: ExternalPersonItem) {
    const source: ExternalPersonSource = { sourceType: externalSearchType.value, item, pending: isNew.value }
    const key = sourceKey(source)
    const exists = externalSources.value.some((entry) => sourceKey(entry) === key)

    if (!exists) {
      externalSources.value = [source, ...externalSources.value]
    }

    selectedExternalKey.value = key
  }

  async function linkPendingExternalSources(personId: number) {
    const pendingSources = externalSources.value.filter((source) => source.pending)

    if (!pendingSources.length) {
      return
    }

    await Promise.all(
      pendingSources.map((source) =>
        setExternalPersonRelation({
          type: source.sourceType,
          relation_id: source.item.relation_id,
          person_id: personId,
        }),
      ),
    )
  }

  async function load() {
    if (isNew.value) {
      return
    }

    loading.value = true
    loadError.value = ''

    try {
      const detail = await getPerson(String(route.params.id))
      form.person_id = detail.person_id
      form.name = detail.name
      form.original_name = detail.original_name
      form.also_known_as = detail.also_known_as || []
      form.tagline = detail.tagline
      form.biography = detail.biography
      form.birthday = detail.birthday || ''
      form.deathday = detail.deathday
      form.gender = detail.gender || 'unknow'
      form.homepage = detail.homepage || null
      form.birthplace = detail.birthplace || ''
      form.is_virtual = Boolean(detail.is_virtual)
      form.is_adult = detail.is_adult
      form.image_profile = detail.image_profile
      form.image_backdrop = detail.image_backdrop
      aliases.value = asCsv(detail.also_known_as)
      canEdit.value = canManageContainer(detail.is_can_edit ?? undefined, detail.is_lock, sign)
      void loadExternalSources(detail.person_id)
    } catch (err) {
      loadError.value = errorMessage(err, '资料加载失败')
    } finally {
      loading.value = false
    }
  }

  function buildPayload(): PersonPayload {
    return {
      ...form,
      original_name: nullable(form.original_name),
      also_known_as: parseCsv(aliases.value),
      tagline: nullable(form.tagline),
      biography: nullable(form.biography),
      birthday: form.birthday || '',
      deathday: nullable(form.deathday),
      gender: form.gender || 'unknow',
      homepage: nullable(form.homepage),
      birthplace: form.birthplace || '',
      image_profile: nullable(form.image_profile),
      image_backdrop: nullable(form.image_backdrop),
    }
  }

  async function submit() {
    if (canEdit.value === false) {
      return
    }

    saveError.value = ''
    saving.value = true

    try {
      const result = await savePerson(buildPayload())
      await linkPendingExternalSources(result.person_id)
      await router.replace(`/person/${result.person_id}`)
    } catch (err) {
      saveError.value = errorMessage(err, '保存失败，请稍后重试。')
    } finally {
      saving.value = false
    }
  }

  async function removePerson() {
    if (!form.person_id) {
      return
    }

    const ok = await confirm({
      title: '删除人员',
      message: `确定删除“${form.name || '这个人员'}”吗？删除后不能恢复。`,
      confirmText: '删除',
      tone: 'danger',
    })

    if (!ok) {
      return
    }

    try {
      await deletePerson(form.person_id)
      await router.replace('/person')
    } catch (err) {
      saveError.value = errorMessage(err, '删除失败，请稍后重试。')
    }
  }

  onMounted(() => {
    void load()
  })
</script>

<template>
  <form class="grid gap-5" @submit.prevent="submit">
    <div class="flex flex-wrap items-center gap-3">
      <AppButton :to="backTo" variant="ghost">
        <ArrowLeft :size="16" />
        {{ isNew ? '返回人员' : '返回详情' }}
      </AppButton>
      <h1 class="text-2xl font-semibold tracking-normal text-slate-950 dark:text-slate-50">{{ pageTitle }}</h1>
    </div>

    <ErrorState v-if="loadError" :message="loadError" @retry="load" />
    <div v-if="saveError" class="rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-800 shadow-sm dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
      {{ saveError }}
    </div>
    <div v-if="loading" class="app-surface rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">正在读取资料</div>

    <template v-else>
      <SectionPanel title="外部资料带入">
        <template #actions>
          <AppButton v-if="!isNew" size="sm" variant="ghost" :disabled="externalLoading || !form.person_id" @click="form.person_id && loadExternalSources(form.person_id)"> 重新读取 </AppButton>
        </template>

        <div class="grid gap-4">
          <p v-if="externalError" class="rounded-md border border-rose-100 bg-rose-50 px-3 py-2 text-sm text-rose-700">{{ externalError }}</p>

          <div class="grid gap-4 lg:grid-cols-[minmax(220px,280px)_1fr]">
            <div class="grid gap-2">
              <div class="text-xs font-semibold text-slate-500">候选资料</div>
              <div
                v-if="externalLoading"
                class="rounded-xl border border-slate-200 bg-white/88 p-4 text-center text-sm text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900/88 dark:text-slate-400"
              >
                正在读取外部资料
              </div>
              <div v-else-if="externalSources.length" class="grid gap-2">
                <article
                  v-for="source in externalSources"
                  :key="sourceKey(source)"
                  class="grid grid-cols-[48px_1fr] gap-3 rounded-xl border p-2 shadow-sm"
                  :class="
                    selectedExternalKey === sourceKey(source)
                      ? 'border-sky-300 bg-sky-50 dark:border-sky-400/40 dark:bg-sky-500/10'
                      : 'border-slate-200 bg-white/88 dark:border-slate-800 dark:bg-slate-900/88'
                  "
                >
                  <AppImage :src="source.item.image_profile" :alt="source.item.name" ratio="profile" class="h-16 w-12 rounded border border-slate-100" />
                  <div class="min-w-0">
                    <div class="flex min-w-0 items-center gap-2">
                      <span class="truncate text-sm font-semibold text-slate-950 dark:text-slate-50">{{ source.item.name }}</span>
                      <span class="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">{{ externalPersonTypeLabel(source.sourceType) }}</span>
                    </div>
                    <p v-if="source.item.original_name" class="mt-0.5 truncate text-xs text-slate-500">{{ source.item.original_name }}</p>
                    <p v-if="genderLabel(source.item.gender) || source.item.birthday" class="mt-0.5 truncate text-xs text-slate-500">
                      {{ [genderLabel(source.item.gender), source.item.birthday].filter(Boolean).join(' / ') }}
                    </p>
                    <div class="mt-2 flex flex-wrap gap-2">
                      <AppButton size="sm" variant="primary" @click="chooseExternalSource(source)"> 采用整份 </AppButton>
                      <AppButton size="sm" variant="ghost" @click="removeExternalSource(source)">
                        <X :size="14" />
                        移除
                      </AppButton>
                      <span v-if="source.pending" class="inline-flex h-8 items-center rounded bg-emerald-50 px-2 text-xs font-medium text-emerald-700">保存后关联</span>
                    </div>
                  </div>
                </article>
              </div>
              <p v-else class="rounded-xl border border-dashed border-slate-200 bg-white/82 p-4 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900/82 dark:text-slate-400">
                没有外部候选资料。
              </p>
            </div>

            <div class="grid content-start gap-3">
              <div class="grid items-end gap-3 md:grid-cols-[140px_1fr_180px_auto]">
                <FormField label="平台">
                  <SearchableSelect v-model="externalSearchType" :options="externalPersonTypes" :clearable="false" :searchable="false" />
                </FormField>
                <FormField label="外部姓名">
                  <ClearableInput v-model="externalSearchKeyword" placeholder="按外部平台姓名搜索" />
                </FormField>
                <FormField label="平台编号">
                  <ClearableInput v-model="externalSearchRelationId" placeholder="平台里的编号" />
                </FormField>
                <AppButton :disabled="externalSearching" @click="searchExternalSources">
                  <Search :size="15" />
                  搜索
                </AppButton>
              </div>

              <div
                v-if="externalSearching"
                class="rounded-xl border border-slate-200 bg-white/88 p-4 text-center text-sm text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900/88 dark:text-slate-400"
              >
                正在搜索外部资料
              </div>
              <div v-else-if="externalSearchResults.length" class="grid gap-2">
                <button
                  v-for="item in externalSearchResults"
                  :key="`${externalSearchType}-${item.relation_id}`"
                  type="button"
                  class="grid grid-cols-[44px_1fr_auto] items-center gap-3 rounded-xl border border-slate-200 bg-white/88 p-2 text-left shadow-sm transition hover:border-sky-200 hover:bg-white hover:shadow-md dark:border-slate-800 dark:bg-slate-900/88 dark:hover:border-sky-400/35 dark:hover:bg-slate-900"
                  @click="selectExternalSource(item)"
                >
                  <AppImage :src="item.image_profile" :alt="item.name" ratio="profile" class="h-16 w-11 rounded border border-slate-100" />
                  <span class="min-w-0">
                    <span class="block truncate text-sm font-semibold text-slate-950 dark:text-slate-50">{{ item.name }}</span>
                    <span v-if="item.original_name" class="mt-0.5 block truncate text-xs text-slate-500">{{ item.original_name }}</span>
                    <span v-if="genderLabel(item.gender)" class="mt-0.5 block truncate text-xs text-slate-500">{{ genderLabel(item.gender) }}</span>
                  </span>
                  <span class="inline-flex h-8 items-center gap-1 rounded-md bg-sky-600 px-3 text-xs font-medium text-white">
                    <Plus :size="14" />
                    加入候选
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div v-if="externalSources.length" class="overflow-hidden rounded-xl border border-slate-200 bg-white/72 shadow-sm dark:border-slate-800 dark:bg-slate-900/72">
            <div class="grid grid-cols-[110px_1fr] border-b border-slate-100 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-500">
              <span>字段</span>
              <span>可选版本</span>
            </div>
            <div v-for="field in importFields" :key="field.key" class="grid grid-cols-[110px_1fr] gap-3 border-b border-slate-100 px-3 py-3 last:border-b-0">
              <div class="text-sm font-medium text-slate-700">{{ field.label }}</div>
              <div v-if="candidateSources(field.key).length" class="flex flex-wrap gap-2">
                <button
                  v-for="source in candidateSources(field.key)"
                  :key="`${field.key}-${source === 'internal' ? 'internal' : sourceKey(source)}`"
                  type="button"
                  class="max-w-full rounded-lg border border-slate-200 bg-white/90 px-3 py-2 text-left text-xs shadow-sm transition hover:border-sky-200 hover:bg-white hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-400/35"
                  @click="applyField(field.key, source)"
                >
                  <span class="block font-medium text-slate-600">{{ fieldSourceLabel(source) }}</span>
                  <span v-if="field.key === 'image_profile'" class="mt-1 block">
                    <AppImage :src="fieldDisplayValue(field.key, source)" :alt="fieldSourceLabel(source)" ratio="profile" class="h-20 w-14 rounded border border-slate-100" />
                  </span>
                  <span v-else-if="field.key === 'image_backdrop'" class="mt-1 block">
                    <AppImage :src="fieldDisplayValue(field.key, source)" :alt="fieldSourceLabel(source)" ratio="backdrop" class="h-14 w-24 rounded border border-slate-100" />
                  </span>
                  <span v-else class="mt-1 line-clamp-3 block max-w-lg whitespace-pre-line text-slate-950 dark:text-slate-100">{{ fieldDisplayValue(field.key, source) }}</span>
                </button>
              </div>
              <div v-else class="text-sm text-slate-400">没有可用版本</div>
            </div>
          </div>
        </div>
      </SectionPanel>

      <div class="app-surface rounded-xl p-4 sm:p-5">
        <div class="grid gap-5">
          <div class="grid items-start gap-4 md:grid-cols-3">
            <FormField label="姓名" required>
              <ClearableInput v-model="form.name" required :maxlength="200" />
            </FormField>
            <FormField label="原名">
              <ClearableInput v-model="form.original_name" :maxlength="200" />
            </FormField>
            <FormField label="出生地">
              <ClearableInput v-model="form.birthplace" />
            </FormField>
          </div>

          <div class="grid items-start gap-4 md:grid-cols-3">
            <FormField label="性别">
              <SearchableSelect v-model="form.gender" :options="genderOptions" :clearable="false" :searchable="false" />
            </FormField>
            <FormField label="出生日期">
              <ClearableInput v-model="form.birthday" type="date" />
            </FormField>
            <FormField label="去世日期">
              <ClearableInput v-model="form.deathday" type="date" />
            </FormField>
          </div>

          <FormField label="标语">
            <ClearableInput v-model="form.tagline" :maxlength="100" show-count />
          </FormField>

          <FormField label="传记">
            <ClearableInput v-model="form.biography" multiline :maxlength="2000" :rows="9" show-count />
          </FormField>

          <div class="grid items-start gap-4 md:grid-cols-3">
            <FormField label="主页地址">
              <ClearableInput v-model="form.homepage" placeholder="https://example.com" />
            </FormField>
            <FormField label="是否虚拟人物">
              <label
                class="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white/90 px-3 text-sm text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950/45 dark:text-slate-300"
              >
                <input v-model="form.is_virtual" type="checkbox" class="h-4 w-4 rounded border-slate-300 text-sky-600" />
                虚拟人物
              </label>
            </FormField>
            <FormField label="是否包含成人内容">
              <label
                class="flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white/90 px-3 text-sm text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-950/45 dark:text-slate-300"
              >
                <input v-model="form.is_adult" type="checkbox" class="h-4 w-4 rounded border-slate-300 text-sky-600" />
                包含成人内容
              </label>
            </FormField>
          </div>

          <div class="grid gap-4 border-t border-slate-100 pt-5 md:grid-cols-2">
            <FormField label="头像">
              <ImageUploadField v-model="form.image_profile" label="头像" ratio="profile" />
            </FormField>
            <FormField label="背景图">
              <ImageUploadField v-model="form.image_backdrop" label="背景图" ratio="backdrop" />
            </FormField>
          </div>
        </div>
      </div>

      <SaveBar :back-to="backTo" :saving="saving" :disabled="canEdit === false" hide-back>
        <template #before-save>
          <AppButton v-if="!isNew && canEdit !== false" variant="danger" @click="removePerson">
            <Trash2 :size="16" />
            删除人员
          </AppButton>
        </template>
      </SaveBar>
    </template>
  </form>
</template>
