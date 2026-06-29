<script setup lang="ts">
  import { computed, onMounted, reactive, ref } from 'vue'
  import { useRoute, useRouter } from 'vue-router'
  import { ArrowLeft, Trash2 } from '@lucide/vue'
  import { deleteVideo, getVideo, saveVideo } from '@/api'
  import type { VideoPayload } from '@/api'
  import type { VideoDetail } from '@/api/types'
  import AppButton from '@/components/AppButton.vue'
  import ClearableInput from '@/components/ClearableInput.vue'
  import DictMultiSelect from '@/components/DictMultiSelect.vue'
  import ErrorState from '@/components/ErrorState.vue'
  import FormField from '@/components/FormField.vue'
  import ImageUploadField from '@/components/ImageUploadField.vue'
  import SaveBar from '@/components/SaveBar.vue'
  import SearchableSelect from '@/components/SearchableSelect.vue'
  import { useConfirm } from '@/composables/confirm'
  import { countries as countryOptions, languages as languageOptions } from '@/dict'
  import { videoStatuses, videoTypes } from '@/dict/video'

  const route = useRoute()
  const router = useRouter()
  const { confirm } = useConfirm()
  const isNew = computed(() => route.path.endsWith('/new'))
  const pageTitle = computed(() => (isNew.value ? '新建视频资料' : '编辑视频资料'))
  const backTo = computed(() => (isNew.value ? '/video' : `/video/${form.video_id}`))
  const saving = ref(false)
  const loading = ref(false)
  const loadError = ref('')
  const saveError = ref('')
  const canEdit = ref(true)
  const videoTypeOptions = videoTypes.map((item) => ({ value: item.value, label: item.label }))
  const videoStatusOptions = videoStatuses.map((item) => ({ value: item.value, label: item.label }))
  const isTv = computed(() => form.video_type === 'tv')
  const dateLabel = computed(() => (isTv.value ? '上线日期' : '上映日期'))

  const form = reactive<VideoPayload>(createDefaultForm())

  function createDefaultForm(): VideoPayload {
    return {
      video_id: null,
      video_type: 'movie',
      video_title: '',
      video_description: '',
      origin_title: null,
      origin_countrys: [],
      original_languages: [],
      tagline: '',
      runtime: null,
      status: 'released',
      date_air: '',
      is_adult: false,
      image_poster: null,
      image_backdrop: null,
      image_logo: null,
    }
  }

  function nullable(value: string | null | undefined) {
    const normalized = String(value || '').trim()
    return normalized || null
  }

  function normalizeRuntime(value: number | null | undefined) {
    if (value === null || value === undefined) {
      return null
    }

    return Math.min(60000, Math.max(0, Number(value) || 0))
  }

  function formFromDetail(detail: VideoDetail): VideoPayload {
    return {
      video_id: detail.video_id,
      video_type: detail.video_type,
      video_title: detail.video_title,
      video_description: detail.video_description || '',
      origin_title: detail.origin_title,
      origin_countrys: detail.origin_countrys || [],
      original_languages: detail.original_languages || [],
      tagline: detail.tagline || '',
      runtime: detail.runtime,
      status: detail.status || 'released',
      date_air: detail.date_air || '',
      is_adult: detail.is_adult,
      image_poster: detail.image_poster,
      image_backdrop: detail.image_backdrop,
      image_logo: detail.image_logo,
    }
  }

  function applyDetail(detail: VideoDetail) {
    Object.assign(form, formFromDetail(detail))
    canEdit.value = detail.is_can_edit
  }

  function buildPayload(): VideoPayload {
    return {
      ...form,
      origin_title: nullable(form.origin_title),
      image_poster: nullable(form.image_poster),
      image_backdrop: nullable(form.image_backdrop),
      image_logo: nullable(form.image_logo),
      runtime: form.video_type === 'movie' ? normalizeRuntime(form.runtime) : null,
    }
  }

  function errorMessage(err: unknown, fallback: string) {
    return err instanceof Error ? err.message : fallback
  }

  async function load() {
    if (isNew.value) {
      return
    }

    loading.value = true
    loadError.value = ''

    try {
      const detail = await getVideo(String(route.params.id))
      applyDetail(detail)
    } catch (err) {
      loadError.value = errorMessage(err, '资料加载失败')
    } finally {
      loading.value = false
    }
  }

  async function submit() {
    saveError.value = ''
    saving.value = true

    try {
      const result = await saveVideo(buildPayload())
      await router.replace(`/video/${result.video_id}`)
    } catch (err) {
      saveError.value = errorMessage(err, '保存失败，请稍后重试。')
    } finally {
      saving.value = false
    }
  }

  async function removeVideo() {
    if (!form.video_id) {
      return
    }

    const ok = await confirm({
      title: '删除视频',
      message: `确定删除“${form.video_title || '这个视频'}”吗？删除后不能恢复。`,
      confirmText: '删除',
      tone: 'danger',
    })

    if (!ok) {
      return
    }

    try {
      await deleteVideo(form.video_id)
      await router.replace('/video')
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
        {{ isNew ? '返回视频' : '返回详情' }}
      </AppButton>
      <h1 class="text-2xl font-semibold tracking-normal text-slate-950 dark:text-slate-50">{{ pageTitle }}</h1>
    </div>

    <ErrorState v-if="loadError" :message="loadError" @retry="load" />
    <div v-if="saveError" class="rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-sm text-amber-800 shadow-sm dark:border-amber-400/30 dark:bg-amber-500/10 dark:text-amber-200">
      {{ saveError }}
    </div>
    <div v-if="loading" class="app-surface rounded-xl p-8 text-center text-sm text-slate-500 dark:text-slate-400">正在读取资料</div>

    <template v-else>
      <div class="app-surface rounded-xl p-4 sm:p-5">
        <div class="grid gap-5">
          <div class="grid items-start gap-4 md:grid-cols-2" :class="isTv ? 'xl:grid-cols-4' : 'xl:grid-cols-5'">
            <FormField label="类型" hint="保存后不可修改。">
              <SearchableSelect v-model="form.video_type" :options="videoTypeOptions" :disabled="!isNew" :clearable="false" />
            </FormField>
            <FormField :label="dateLabel">
              <ClearableInput v-model="form.date_air" type="date" />
            </FormField>
            <FormField v-if="!isTv" label="时长" hint="填写电影时长，单位为分钟。">
              <ClearableInput v-model="form.runtime" type="number" min="0" max="60000" />
            </FormField>
            <FormField label="状态">
              <SearchableSelect v-model="form.status" :options="videoStatusOptions" :clearable="false" />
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

          <div class="grid items-start gap-4 md:grid-cols-2">
            <FormField label="国家" hint="选择作品主要发行或制作地区。">
              <DictMultiSelect v-model="form.origin_countrys" :options="countryOptions" placeholder="搜索国家、地区或代码" />
            </FormField>
            <FormField label="语言" hint="选择作品使用的主要语言。">
              <DictMultiSelect v-model="form.original_languages" :options="languageOptions" placeholder="搜索语言或代码" />
            </FormField>
          </div>

          <div class="grid items-start gap-4 md:grid-cols-2">
            <FormField label="标题" required>
              <ClearableInput v-model="form.video_title" required :maxlength="200" />
            </FormField>
            <FormField label="原始标题">
              <ClearableInput v-model="form.origin_title" :maxlength="200" />
            </FormField>
          </div>

          <FormField label="一句话介绍" hint="适合放一句短标签或宣传语。">
            <ClearableInput v-model="form.tagline" :maxlength="100" show-count />
          </FormField>

          <FormField label="简介" required>
            <ClearableInput v-model="form.video_description" required multiline :maxlength="2000" :rows="9" show-count />
          </FormField>

          <div class="grid gap-4 border-t border-slate-100 pt-5 md:grid-cols-3">
            <FormField label="海报">
              <ImageUploadField v-model="form.image_poster" label="海报" ratio="poster" reserve-message-space />
            </FormField>
            <FormField label="背景图">
              <ImageUploadField v-model="form.image_backdrop" label="背景图" ratio="backdrop" reserve-message-space />
            </FormField>
            <FormField label="Logo">
              <ImageUploadField v-model="form.image_logo" label="Logo" ratio="square" reserve-message-space />
            </FormField>
          </div>
        </div>
      </div>

      <SaveBar :back-to="backTo" :saving="saving" :disabled="canEdit === false" hide-back>
        <template #before-save>
          <AppButton v-if="!isNew && canEdit !== false" variant="danger" @click="removeVideo">
            <Trash2 :size="16" />
            删除视频
          </AppButton>
        </template>
      </SaveBar>
    </template>
  </form>
</template>
