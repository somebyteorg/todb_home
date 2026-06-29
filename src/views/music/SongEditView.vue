<script setup lang="ts">
  import { computed, onMounted, reactive, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { deleteSong, getSong, saveSong } from '@/api'
  import type { SongPayload } from '@/api'
  import type { PersonLite, SongDetail } from '@/api/types'
  import ClearableInput from '@/components/ClearableInput.vue'
  import FormField from '@/components/FormField.vue'
  import ImageUploadField from '@/components/ImageUploadField.vue'
  import { useConfirm } from '@/composables/confirm'
  import { canManageContainer } from '@/composables/resourceAccess'
  import { useSignStore } from '@/stores/sign'
  import MusicArtistPicker from '@/views/music/components/MusicArtistPicker.vue'
  import MusicEditLayout from '@/views/music/components/MusicEditLayout.vue'
  import { artistIdsFromPeople, errorMessage, normalizeDurationSeconds, nullableText, optionalText, requireArtistIds } from '@/views/music/musicEditUtils'

  const route = useRoute()
  const router = useRouter()
  const sign = useSignStore()
  const { confirm } = useConfirm()
  const isNew = computed(() => route.path.endsWith('/new'))
  const pageTitle = computed(() => (isNew.value ? '新建歌曲资料' : '编辑歌曲资料'))
  const backTo = computed(() => (isNew.value ? '/music?tab=song' : `/music/song/${route.params.id || form.song_id}`))
  const backLabel = computed(() => (isNew.value ? '返回歌曲' : '返回详情'))
  const loading = ref(false)
  const saving = ref(false)
  const loadError = ref('')
  const saveError = ref('')
  const artistPeople = ref<PersonLite[]>([])
  const canEdit = ref(true)

  const form = reactive<SongPayload>(createDefaultForm())

  function createDefaultForm(): SongPayload {
    return {
      song_id: null,
      isrc: '',
      name: '',
      description: null,
      tagline: '',
      release_date: '',
      duration: 0,
      is_adult: false,
      image_poster: null,
      person_id_artists: [],
    }
  }

  function formFromDetail(detail: SongDetail): SongPayload {
    return {
      song_id: detail.song_id,
      isrc: detail.isrc || '',
      name: detail.name,
      description: detail.description,
      tagline: detail.tagline || '',
      release_date: detail.release_date || '',
      duration: detail.duration || 0,
      is_adult: Boolean(detail.is_adult),
      image_poster: detail.image_poster,
      person_id_artists: artistIdsFromPeople(detail.person_artists),
    }
  }

  function applyDetail(detail: SongDetail) {
    Object.assign(form, formFromDetail(detail))
    artistPeople.value = detail.person_artists
    canEdit.value = canManageContainer(detail.is_can_edit ?? undefined, detail.is_lock, sign)
  }

  function buildPayload(): SongPayload {
    return {
      ...form,
      isrc: optionalText(form.isrc),
      description: nullableText(form.description),
      tagline: optionalText(form.tagline),
      release_date: optionalText(form.release_date),
      is_adult: Boolean(form.is_adult),
      image_poster: nullableText(form.image_poster),
      duration: normalizeDurationSeconds(form.duration),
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
      const detail = await getSong(String(route.params.id))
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
      const result = await saveSong(buildPayload())
      await router.replace(`/music/song/${result.song_id}`)
    } catch (err) {
      saveError.value = errorMessage(err, '保存失败，请稍后重试。')
    } finally {
      saving.value = false
    }
  }

  async function removeSong() {
    if (!form.song_id) {
      return
    }

    const ok = await confirm({
      title: '删除歌曲',
      message: `确定删除“${form.name || '这首歌曲'}”吗？删除后不能恢复。`,
      confirmText: '删除',
      tone: 'danger',
    })

    if (!ok) {
      return
    }

    try {
      await deleteSong(form.song_id)
      await router.replace('/music?tab=song')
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
    delete-text="删除歌曲"
    @submit="submit"
    @retry="load"
    @delete="removeSong"
  >
    <div class="grid gap-5">
      <div class="grid items-start gap-4 md:grid-cols-2 xl:grid-cols-5">
        <FormField label="歌曲名称" required>
          <ClearableInput v-model="form.name" required />
        </FormField>
        <FormField label="时长" hint="填写秒数。">
          <ClearableInput v-model="form.duration" type="number" min="0" max="60000" />
        </FormField>
        <FormField label="发行日期">
          <ClearableInput v-model="form.release_date" type="date" />
        </FormField>
        <FormField label="ISRC">
          <ClearableInput v-model="form.isrc" />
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
