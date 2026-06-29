<script setup lang="ts">
  import { computed, onMounted, reactive, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { deleteAlbum, getAlbum, saveAlbum } from '@/api'
  import type { AlbumPayload } from '@/api'
  import type { AlbumDetail, PersonLite } from '@/api/types'
  import ClearableInput from '@/components/ClearableInput.vue'
  import FormField from '@/components/FormField.vue'
  import ImageUploadField from '@/components/ImageUploadField.vue'
  import SearchableSelect from '@/components/SearchableSelect.vue'
  import { useConfirm } from '@/composables/confirm'
  import { canManageContainer } from '@/composables/resourceAccess'
  import { albumTypes } from '@/dict/music'
  import { useSignStore } from '@/stores/sign'
  import MusicArtistPicker from '@/views/music/components/MusicArtistPicker.vue'
  import MusicEditLayout from '@/views/music/components/MusicEditLayout.vue'
  import { artistIdsFromPeople, errorMessage, nullableText, optionalText, requireArtistIds } from '@/views/music/musicEditUtils'

  const route = useRoute()
  const router = useRouter()
  const sign = useSignStore()
  const { confirm } = useConfirm()
  const isNew = computed(() => route.path.endsWith('/new'))
  const pageTitle = computed(() => (isNew.value ? '新建专辑资料' : '编辑专辑资料'))
  const backTo = computed(() => (isNew.value ? '/music' : `/music/album/${route.params.id || form.album_id}`))
  const backLabel = computed(() => (isNew.value ? '返回音乐' : '返回详情'))
  const loading = ref(false)
  const saving = ref(false)
  const loadError = ref('')
  const saveError = ref('')
  const artistPeople = ref<PersonLite[]>([])
  const canEdit = ref(true)

  const form = reactive<AlbumPayload>(createDefaultForm())

  function createDefaultForm(): AlbumPayload {
    return {
      album_id: null,
      upc: null,
      name: '',
      description: null,
      tagline: '',
      release_date: '',
      release_company: null,
      type: 'album',
      is_adult: false,
      image_poster: null,
      person_id_artists: [],
    }
  }

  function formFromDetail(detail: AlbumDetail): AlbumPayload {
    return {
      album_id: detail.album_id,
      upc: detail.upc,
      name: detail.name,
      description: detail.description,
      tagline: detail.tagline || '',
      release_date: detail.release_date || '',
      release_company: detail.release_company,
      type: detail.type || 'album',
      is_adult: Boolean(detail.is_adult),
      image_poster: detail.image_poster,
      person_id_artists: artistIdsFromPeople(detail.person_artists),
    }
  }

  function applyDetail(detail: AlbumDetail) {
    Object.assign(form, formFromDetail(detail))
    artistPeople.value = detail.person_artists
    canEdit.value = canManageContainer(detail.is_can_edit ?? undefined, detail.is_lock, sign)
  }

  function buildPayload(): AlbumPayload {
    return {
      ...form,
      upc: nullableText(form.upc),
      description: nullableText(form.description),
      tagline: optionalText(form.tagline),
      release_date: optionalText(form.release_date),
      release_company: nullableText(form.release_company),
      is_adult: Boolean(form.is_adult),
      image_poster: nullableText(form.image_poster),
      person_id_artists: requireArtistIds(form.person_id_artists),
    }
  }

  async function load() {
    if (isNew.value) {
      return
    }

    loading.value = true
    loadError.value = ''

    try {
      const detail = await getAlbum(String(route.params.id))
      applyDetail(detail)
    } catch (err) {
      loadError.value = errorMessage(err, '资料加载失败')
    } finally {
      loading.value = false
    }
  }

  async function submit() {
    saveError.value = ''

    if (requireArtistIds(form.person_id_artists).length === 0) {
      saveError.value = '请至少选择一个已关联内部资料的艺人。'
      return
    }

    saving.value = true

    try {
      const result = await saveAlbum(buildPayload())
      await router.replace(`/music/album/${result.album_id}`)
    } catch (err) {
      saveError.value = errorMessage(err, '保存失败，请稍后重试。')
    } finally {
      saving.value = false
    }
  }

  async function removeAlbum() {
    if (!form.album_id) {
      return
    }

    const ok = await confirm({
      title: '删除专辑',
      message: `确定删除“${form.name || '这张专辑'}”吗？删除后不能恢复。`,
      confirmText: '删除',
      tone: 'danger',
    })

    if (!ok) {
      return
    }

    try {
      await deleteAlbum(form.album_id)
      await router.replace('/music')
    } catch (err) {
      saveError.value = errorMessage(err, '删除失败，请稍后重试。')
    }
  }

  onMounted(() => {
    void load()
  })
</script>

<template>
  <MusicEditLayout
    :title="pageTitle"
    :back-to="backTo"
    :back-label="backLabel"
    :loading="loading"
    :saving="saving"
    :load-error="loadError"
    :save-error="saveError"
    :can-edit="canEdit"
    :show-delete="!isNew && canEdit"
    delete-text="删除专辑"
    @submit="submit"
    @retry="load"
    @delete="removeAlbum"
  >
    <div class="grid gap-5">
      <div class="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-5">
        <FormField label="专辑名称" required>
          <ClearableInput v-model="form.name" required />
        </FormField>
        <FormField label="类型">
          <SearchableSelect v-model="form.type" :options="albumTypes" :clearable="false" />
        </FormField>
        <FormField label="发行日期">
          <ClearableInput v-model="form.release_date" type="date" />
        </FormField>
        <FormField label="upc">
          <ClearableInput v-model="form.upc" />
        </FormField>
        <FormField label="是否包含成人内容">
          <label class="flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-950/45 dark:text-slate-300">
            <input v-model="form.is_adult" type="checkbox" class="h-4 w-4 rounded border-slate-300 text-sky-600" />
            包含成人内容
          </label>
        </FormField>
      </div>

      <FormField label="一句话介绍">
        <ClearableInput v-model="form.tagline" :maxlength="100" show-count />
      </FormField>

      <FormField label="简介">
        <ClearableInput v-model="form.description" multiline :maxlength="2000" :rows="9" show-count />
      </FormField>

      <div class="border-t border-slate-100 pt-5 dark:border-slate-800">
        <FormField label="封面">
          <ImageUploadField v-model="form.image_poster" label="封面" ratio="poster" dense reserve-message-space />
        </FormField>
      </div>

      <div class="border-t border-slate-100 pt-5 dark:border-slate-800">
        <FormField label="艺人" hint="搜索人员资料并选择艺人。">
          <MusicArtistPicker v-model="form.person_id_artists" :initial-people="artistPeople" />
        </FormField>
      </div>
    </div>
  </MusicEditLayout>
</template>
