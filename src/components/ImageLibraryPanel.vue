<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import { Check, ImagePlus, Star, Trash2 } from '@lucide/vue'
  import Viewer from 'viewerjs'
  import 'viewerjs/dist/viewer.css'
  import { deleteImage, getImages, saveImage, setImageDefault, uploadImage } from '@/api'
  import type { ImageItem } from '@/api/types'
  import AppButton from '@/components/AppButton.vue'
  import AppImage from '@/components/AppImage.vue'
  import ClearableInput from '@/components/ClearableInput.vue'
  import CopyButton from '@/components/CopyButton.vue'
  import LockButton from '@/components/LockButton.vue'
  import SearchableSelect from '@/components/SearchableSelect.vue'
  import SectionPanel from '@/components/SectionPanel.vue'
  import StatusPill from '@/components/StatusPill.vue'
  import { useConfirm } from '@/composables/confirm'
  import { canManageResource } from '@/composables/resourceAccess'
  import { imageUrl } from '@/config/image'
  import { relationTypes, type RelationType } from '@/config/relation'
  import { languages } from '@/dict'
  import { useSignStore } from '@/stores/sign'

  type ImageType = 'backdrop' | 'logo' | 'poster' | 'profile'

  const props = defineProps<{
    relationType: RelationType
    relationId: string | number
    types: ImageType[]
    canEdit?: boolean
  }>()

  const sign = useSignStore()
  const { confirm } = useConfirm()
  const activeType = ref<ImageType>(props.types[0] || 'poster')
  const items = ref<ImageItem[]>([])
  const loading = ref(false)
  const loadingMore = ref(false)
  const saving = ref(false)
  const uploading = ref(false)
  const message = ref('')
  const language = ref('zh')
  const isAdult = ref(false)
  const uploadedPath = ref('')
  const fileInput = ref<HTMLInputElement | null>(null)
  const viewerRoot = ref<HTMLElement | null>(null)
  const viewer = ref<Viewer | null>(null)
  const viewerOpen = ref(false)
  const page = ref(1)
  const pageSize = 6
  const total = ref(0)
  const canSetDefault = computed(() => props.canEdit !== false)

  const typeLabels: Record<ImageType, string> = {
    backdrop: '背景',
    logo: 'Logo',
    poster: '海报',
    profile: '个人资料',
  }

  const imageRatio = computed(() => {
    if (activeType.value === 'backdrop') {
      return 'backdrop'
    }

    if (activeType.value === 'profile') {
      return 'profile'
    }

    if (activeType.value === 'logo') {
      return 'square'
    }

    return 'poster'
  })
  const languageOptions = [
    { value: '', label: '不限定语言' },
    ...languages.map((item) => ({
      value: item.code,
      label: `${item.name} / ${item.english} (${item.code})`,
      keywords: `${item.name} ${item.english} ${item.code}`,
    })),
  ]
  async function load(nextPage = 1) {
    if (nextPage === 1) {
      loading.value = true
    } else {
      loadingMore.value = true
    }
    message.value = ''

    try {
      const result = await getImages({
        type: activeType.value,
        relation_type: props.relationType,
        relation_id: props.relationId,
        page: nextPage,
        page_size: pageSize,
      })
      page.value = nextPage
      total.value = result.total
      items.value = nextPage === 1 ? result.items : [...items.value, ...result.items]
    } catch (err) {
      message.value = err instanceof Error ? err.message : '图片加载失败。'
    } finally {
      loading.value = false
      loadingMore.value = false
    }
  }

  async function loadMore() {
    if (items.value.length >= total.value || loadingMore.value) {
      return
    }

    await load(page.value + 1)
  }

  function imagePreviewTitle(image: ImageItem) {
    let nickname = image.user?.nickname
    return nickname ? `@${nickname}` : typeLabels[activeType.value]
  }

  function imageLanguageLabel(language: string | null) {
    if (!language) {
      return ''
    }

    return languages.find((item) => item.code === language)?.name || language
  }

  function canManageImage(image: ImageItem) {
    return canManageResource(image, canSetDefault.value, sign)
  }

  function canDeleteImage(image: ImageItem) {
    return image.is_can_delete && canManageImage(image)
  }

  function ensureViewer() {
    if (viewer.value || !viewerRoot.value) {
      return viewer.value
    }

    viewer.value = new Viewer(viewerRoot.value, {
      backdrop: true,
      button: true,
      fullscreen: true,
      keyboard: true,
      loading: true,
      loop: false,
      movable: true,
      navbar: true,
      rotatable: false,
      scalable: false,
      slideOnTouch: true,
      title: (image: HTMLImageElement) => image.alt,
      toolbar: true,
      tooltip: true,
      transition: true,
      url: 'data-original',
      zoomable: true,
      zoomOnTouch: true,
      zoomOnWheel: true,
      zIndex: 80,
      hidden: () => {
        viewerOpen.value = false
      },
      shown: () => {
        viewerOpen.value = true
      },
    })

    return viewer.value
  }

  function updateViewer() {
    void nextTick().then(() => {
      viewer.value?.update()
    })
  }

  async function openPreview(image: ImageItem) {
    const index = items.value.findIndex((item) => item.image_id === image.image_id)

    if (index === -1) {
      return
    }

    await nextTick()
    ensureViewer()?.view(index)
  }

  function hideViewer() {
    viewer.value?.hide(true)
    viewerOpen.value = false
  }

  function handleViewerEscape(event: KeyboardEvent) {
    if (!viewerOpen.value || event.key !== 'Escape') {
      return
    }

    event.preventDefault()
    event.stopImmediatePropagation()
    hideViewer()
  }

  async function onFileChange(event: Event) {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]

    if (!file) {
      return
    }

    uploading.value = true
    message.value = ''

    try {
      const result = await uploadImage(file)
      uploadedPath.value = result.image_path
      message.value = '已上传。确认信息后保存到图片库。'
    } catch (err) {
      message.value = err instanceof Error ? err.message : '上传失败，请稍后重试。'
    } finally {
      uploading.value = false
      input.value = ''
    }
  }

  function chooseFile() {
    if (saving.value || uploading.value) {
      return
    }

    fileInput.value?.click()
  }

  async function saveToLibrary() {
    if (!uploadedPath.value) {
      message.value = '请先上传图片。'
      return
    }

    saving.value = true

    try {
      await saveImage({
        type: activeType.value,
        relation_type: props.relationType,
        relation_id: props.relationId,
        language: language.value,
        is_adult: isAdult.value,
        image_path: uploadedPath.value,
      })
      uploadedPath.value = ''
      language.value = 'zh'
      isAdult.value = false
      message.value = '已保存到图片库。'
      await load()
    } catch (err) {
      message.value = err instanceof Error ? err.message : '保存失败，请稍后重试。'
    } finally {
      saving.value = false
    }
  }

  async function makeDefault(imageId: number) {
    const ok = await confirm({
      title: '设为默认图片',
      message: '确定将这张图片设为默认图片吗？',
      confirmText: '设为默认',
    })

    if (!ok) {
      return
    }

    saving.value = true

    try {
      await setImageDefault(imageId)
      message.value = '已设为默认图片。'
      await load()
    } catch (err) {
      message.value = err instanceof Error ? err.message : '设置失败，请稍后重试。'
    } finally {
      saving.value = false
    }
  }

  async function remove(imageId: number) {
    const ok = await confirm({
      title: '删除图片',
      message: '确定删除这张图片吗？删除后无法从这里恢复。',
      confirmText: '删除',
      tone: 'danger',
    })

    if (!ok) {
      return
    }

    saving.value = true

    try {
      await deleteImage(imageId)
      message.value = '已删除图片。'
      await load()
    } catch (err) {
      message.value = err instanceof Error ? err.message : '删除失败，请稍后重试。'
    } finally {
      saving.value = false
    }
  }

  watch(activeType, () => {
    uploadedPath.value = ''
    hideViewer()
    void load()
  })

  watch(items, updateViewer)

  onMounted(() => {
    window.addEventListener('keydown', handleViewerEscape, true)
    void load()
  })

  onBeforeUnmount(() => {
    window.removeEventListener('keydown', handleViewerEscape, true)
    viewer.value?.destroy()
    viewer.value = null
  })
</script>

<template>
  <SectionPanel title="更多图片" description="主图只保留一张；其他海报、背景和二创图片可以保存到图片库。">
    <div class="grid gap-4">
      <div class="flex flex-wrap gap-2">
        <button
          v-for="type in types"
          :key="type"
          type="button"
          class="rounded-md border px-3 py-1.5 text-sm font-medium transition"
          :class="activeType === type ? 'border-sky-200 bg-sky-50 text-sky-700' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'"
          @click="activeType = type"
        >
          {{ typeLabels[type] }}
        </button>
      </div>

      <div v-if="canSetDefault" class="grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 lg:grid-cols-[160px_1fr]">
        <div class="relative block cursor-pointer" role="button" tabindex="0" @click="chooseFile" @keydown.enter.prevent="chooseFile" @keydown.space.prevent="chooseFile">
          <input ref="fileInput" type="file" accept="image/*" class="sr-only" :disabled="saving || uploading" @change="onFileChange" />
          <AppImage :src="uploadedPath" :ratio="imageRatio" :alt="typeLabels[activeType]" class="rounded-md border border-slate-200 bg-white" />
          <span class="absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-slate-950/75 px-2 py-1 text-[11px] font-medium text-white">
            <ImagePlus :size="13" />
            {{ uploading ? '上传中' : '上传图片' }}
          </span>
          <CopyButton v-if="uploadedPath" :text="uploadedPath" label="复制标识" copied-label="已复制" class="absolute bottom-2 left-2" />
        </div>
        <div class="grid content-start gap-3">
          <ClearableInput v-model="uploadedPath" placeholder="图片标识" />
          <div class="grid gap-3 sm:grid-cols-2">
            <SearchableSelect v-model="language" :options="languageOptions" :clearable="false" />
            <label class="flex h-10 items-center gap-2 rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-700">
              <input v-model="isAdult" type="checkbox" class="h-4 w-4 rounded border-slate-300 text-sky-600" />
              成人内容
            </label>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <AppButton size="sm" variant="primary" :disabled="saving || uploading || !uploadedPath" @click="saveToLibrary">
              <Check :size="15" />
              保存到图片库
            </AppButton>
            <span class="text-xs text-slate-500">{{ message || '上传后需要保存，才会出现在图片库中。' }}</span>
          </div>
        </div>
      </div>
      <p v-else class="rounded-md border border-slate-200 bg-slate-50 p-3 text-sm text-slate-500">
        {{ sign.isSignedIn ? '当前账号不能上传或保存图片。' : '登录后可以上传和保存更多图片。' }}
      </p>

      <div v-if="loading" class="rounded-md border border-slate-200 bg-white p-6 text-center text-sm text-slate-500">正在加载图片</div>
      <template v-else-if="items.length">
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <article v-for="image in items" :key="image.image_id" class="overflow-hidden rounded-md border border-slate-200 bg-white">
            <div
              class="block w-full cursor-pointer bg-slate-50 p-2 text-left"
              role="button"
              tabindex="0"
              @click="openPreview(image)"
              @keydown.enter.prevent="openPreview(image)"
              @keydown.space.prevent="openPreview(image)"
            >
              <div class="relative mx-auto w-fit max-w-full">
                <AppImage
                  :src="image.image_path"
                  :ratio="imageRatio"
                  :alt="typeLabels[activeType]"
                  class="rounded-md border border-slate-200 bg-white"
                  :class="{
                    'max-w-full': activeType === 'backdrop',
                    'max-w-40': activeType === 'poster',
                    'max-w-32': activeType === 'profile' || activeType === 'logo',
                  }"
                />
                <span v-if="image.is_default" class="absolute left-2 top-2 rounded bg-emerald-600/90 px-2 py-1 text-[11px] font-medium text-white shadow-sm"> 默认 </span>
                <div class="absolute left-2 bottom-2">
                  <LockButton size="sm" :relation-type="relationTypes.image" :relation-id="image.image_id" :locked="image.is_lock" @change="image.is_lock = $event" />
                </div>
                <CopyButton :text="image.image_path" label="复制标识" copied-label="已复制" class="absolute right-2 top-2" />
                <span v-if="image.user?.nickname" class="absolute bottom-2 right-2 max-w-[60%] truncate rounded bg-slate-950/75 px-2 py-1 text-[11px] font-medium text-white">
                  {{ image.user.nickname }}
                </span>
              </div>
            </div>
            <div class="p-3">
              <div class="flex min-h-8 items-center justify-between gap-2">
                <div class="flex min-w-0 flex-wrap items-center gap-1.5">
                  <StatusPill v-if="image.is_adult" tone="rose">成人</StatusPill>
                  <StatusPill v-if="image.language">{{ imageLanguageLabel(image.language) }}</StatusPill>
                </div>
                <div v-if="sign.isSignedIn" class="flex shrink-0 flex-wrap justify-end gap-2">
                  <AppButton v-if="canManageImage(image) && !image.is_default" size="sm" :disabled="saving" @click="makeDefault(image.image_id)">
                    <Star :size="14" />
                    设为默认
                  </AppButton>
                  <AppButton v-if="canDeleteImage(image)" size="sm" variant="danger" :disabled="saving" @click="remove(image.image_id)">
                    <Trash2 :size="14" />
                    删除
                  </AppButton>
                </div>
              </div>
            </div>
          </article>
        </div>
        <div v-if="items.length < total" class="flex justify-center">
          <AppButton :disabled="loadingMore" @click="loadMore">
            {{ loadingMore ? '正在加载' : '加载更多' }}
          </AppButton>
        </div>
      </template>
      <p v-else class="rounded-md border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-500">暂无图片。</p>
    </div>

    <div ref="viewerRoot" class="pointer-events-none fixed -left-[9999px] top-0 h-px w-px overflow-hidden opacity-0" aria-hidden="true">
      <img
        v-for="image in items"
        :key="`viewer-${image.image_id}`"
        :src="imageUrl(image.image_path, 'thumb')"
        :data-original="imageUrl(image.image_path, 'original')"
        :alt="imagePreviewTitle(image)"
      />
    </div>
  </SectionPanel>
</template>

<style scoped>
  :global(.viewer-title) {
    font-size: 14px;
    line-height: 1.5;
    margin-bottom: 8px;
  }

  :global(.viewer-toolbar > ul) {
    padding: 8px 4px 10px;
  }

  :global(.viewer-toolbar > ul > li) {
    height: 36px;
    width: 36px;
  }

  :global(.viewer-toolbar > ul > li::before) {
    margin: 8px;
    transform: scale(1.2);
    transform-origin: center;
  }

  :global(.viewer-toolbar > ul > li + li) {
    margin-left: 5px;
  }

  :global(.viewer-toolbar > ul > .viewer-small),
  :global(.viewer-toolbar > ul > .viewer-large) {
    height: 36px;
    margin-bottom: 0;
    margin-top: 0;
    width: 36px;
  }

  :global(.viewer-toolbar > ul > .viewer-small::before),
  :global(.viewer-toolbar > ul > .viewer-large::before) {
    margin: 8px;
  }
</style>
