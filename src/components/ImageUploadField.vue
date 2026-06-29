<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { Check, Copy, Hash, X } from '@lucide/vue'
  // @ts-ignore @vueuse/core type resolution is noisy in this project setup.
  import { useClipboard } from '@vueuse/core'
  import { uploadImage } from '@/api'
  import AppButton from '@/components/AppButton.vue'
  import AppImage from '@/components/AppImage.vue'
  import AppModal from '@/components/AppModal.vue'
  import ClearableInput from '@/components/ClearableInput.vue'

  const props = withDefaults(
    defineProps<{
      modelValue: string | null
      label: string
      ratio?: 'poster' | 'backdrop' | 'square' | 'profile'
      compact?: boolean
      dense?: boolean
      reserveMessageSpace?: boolean
    }>(),
    {
      ratio: 'poster',
      compact: false,
      dense: false,
      reserveMessageSpace: false,
    },
  )

  const emit = defineEmits<{
    'update:modelValue': [value: string | null]
  }>()

  const uploading = ref(false)
  const message = ref('')
  const fileInput = ref<HTMLInputElement | null>(null)
  const pathModalOpen = ref(false)
  const pathDraft = ref('')
  const { copy, copied, isSupported } = useClipboard()
  const canCopy = computed(() => Boolean(props.modelValue) && isSupported.value)
  const frameClass = computed(() => {
    if (props.dense) {
      const maxWidth = props.ratio === 'backdrop' ? 'max-w-md' : 'max-w-xs'

      return `grid w-full ${maxWidth} gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[8.5rem_1fr] sm:items-start`
    }

    if (props.compact) {
      return 'grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[8.5rem_1fr] sm:items-start'
    }

    return 'grid gap-3 rounded-md border border-slate-200 bg-slate-50 p-3'
  })
  const previewClass = computed(() => {
    const base = 'rounded-md border border-slate-200 bg-white'

    if (props.dense) {
      if (props.ratio === 'backdrop') {
        return `${base} w-44 sm:w-52`
      }

      if (props.ratio === 'square') {
        return `${base} w-24`
      }

      return `${base} w-20 sm:w-24`
    }

    if (props.compact) {
      if (props.ratio === 'backdrop') {
        return `${base} w-36 sm:w-32`
      }

      if (props.ratio === 'square') {
        return `${base} w-24`
      }

      return `${base} w-20 sm:w-24`
    }

    if (props.ratio === 'backdrop') {
      return `${base} mx-auto w-full max-w-full`
    }

    if (props.ratio === 'profile' || props.ratio === 'square') {
      return `${base} mx-auto w-full max-w-36`
    }

    return `${base} mx-auto w-full max-w-44`
  })

  function setMessage(err: unknown, fallback: string) {
    message.value = err instanceof Error ? err.message : fallback
  }

  async function uploadFile(file: File) {
    uploading.value = true
    message.value = ''

    try {
      const result = await uploadImage(file)
      emit('update:modelValue', result.image_path)
      message.value = '已上传并填入图片标识。'
    } catch (err) {
      setMessage(err, '上传失败，请稍后重试。')
    } finally {
      uploading.value = false
    }
  }

  function handleFileChange(event: Event) {
    const input = event.target as HTMLInputElement
    const file = input.files?.[0]

    if (!file) {
      return
    }

    void uploadFile(file).finally(() => {
      input.value = ''
    })
  }

  function chooseFile() {
    if (uploading.value) {
      return
    }

    fileInput.value?.click()
  }

  function openPathModal() {
    pathDraft.value = props.modelValue || ''
    pathModalOpen.value = true
  }

  function savePathDraft() {
    emit('update:modelValue', pathDraft.value.trim() || null)
    pathModalOpen.value = false
  }

  function removeImage() {
    emit('update:modelValue', null)
  }

  function copyImagePath() {
    if (!props.modelValue || !isSupported.value) {
      return
    }

    void copy(props.modelValue)
  }
</script>

<template>
  <div :class="frameClass">
    <div class="group relative block">
      <input ref="fileInput" type="file" accept="image/*" class="sr-only" :disabled="uploading" @change="handleFileChange" />
      <div class="cursor-pointer" role="button" tabindex="0" @click="chooseFile" @keydown.enter.prevent="chooseFile" @keydown.space.prevent="chooseFile">
        <AppImage :src="modelValue" :alt="label" :ratio="ratio" empty-icon="upload" :class="previewClass" />
      </div>
      <button
        type="button"
        class="absolute left-2 top-2 inline-flex items-center gap-1 rounded bg-white/90 px-2 py-1 text-[11px] font-medium text-slate-700 shadow-sm hover:bg-white"
        @click.stop="openPathModal"
      >
        <Hash :size="13" />
        标识上传
      </button>
      <span v-if="uploading" class="absolute inset-x-2 top-1/2 flex -translate-y-1/2 items-center justify-center rounded bg-slate-950/60 px-2 py-2 text-xs font-medium text-white"> 上传中 </span>
      <div
        v-if="modelValue"
        data-no-upload
        class="absolute inset-x-2 top-1/2 flex -translate-y-1/2 items-center justify-center gap-2 opacity-0 transition group-hover:opacity-100"
        @pointerdown.stop
        @mousedown.stop
        @click.stop
      >
        <AppButton v-if="canCopy" size="icon" variant="secondary" title="复制图片标识" aria-label="复制图片标识" class="shadow-sm" @click.stop="copyImagePath">
          <Check v-if="copied" :size="15" />
          <Copy v-else :size="15" />
        </AppButton>
        <AppButton size="icon" variant="danger" title="移除图片" aria-label="移除图片" class="shadow-sm" @click.stop="removeImage">
          <X :size="15" />
        </AppButton>
      </div>
    </div>
    <div class="grid min-w-0 content-start gap-2" :class="reserveMessageSpace ? 'min-h-4' : ''">
      <p v-if="message" class="text-xs leading-4 text-slate-500">{{ message }}</p>
    </div>

    <AppModal :open="pathModalOpen" title="标识上传" description="填写已有图片标识，保存后会使用这张图片。" @close="pathModalOpen = false">
      <div class="grid gap-4">
        <ClearableInput v-model="pathDraft" placeholder="图片标识" />
        <div class="flex justify-end gap-2">
          <AppButton variant="ghost" @click="pathModalOpen = false">取消</AppButton>
          <AppButton variant="primary" @click="savePathDraft">使用标识</AppButton>
        </div>
      </div>
    </AppModal>
  </div>
</template>
