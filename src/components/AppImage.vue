<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { ImageOff, Upload } from '@lucide/vue'
  import { imageUrl, type ImageSize } from '@/config/image'

  const props = withDefaults(
    defineProps<{
      src?: string | null
      alt?: string
      ratio?: 'poster' | 'backdrop' | 'square' | 'profile'
      fit?: 'cover' | 'contain'
      size?: ImageSize
      emptyIcon?: 'image' | 'upload'
    }>(),
    {
      alt: '',
      ratio: 'poster',
      fit: 'cover',
      size: undefined,
      emptyIcon: 'image',
    },
  )

  const index = ref(0)
  const displaySize = computed<ImageSize>(() => {
    if (props.size) {
      return props.size
    }

    if (props.ratio === 'backdrop') {
      return 'backdrop'
    }

    if (props.ratio === 'profile') {
      return 'profile'
    }

    return 'poster'
  })
  const sources = computed(() => [imageUrl(props.src, displaySize.value)].filter(Boolean))
  const currentSource = computed(() => sources.value[index.value] || '')

  watch(
    () => props.src,
    () => {
      index.value = 0
    },
  )

  function handleError() {
    index.value += 1
  }
</script>

<template>
  <div
    class="relative overflow-hidden bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500"
    :class="{
      'aspect-[2/3]': ratio === 'poster' || ratio === 'profile',
      'aspect-video': ratio === 'backdrop',
      'aspect-square': ratio === 'square',
    }"
  >
    <img v-if="currentSource" :src="currentSource" :alt="alt" class="h-full w-full" :class="fit === 'cover' ? 'object-cover' : 'object-contain'" loading="lazy" @error="handleError" />
    <div v-else class="flex h-full w-full items-center justify-center bg-gradient-to-b from-white/75 to-slate-100 dark:from-slate-800 dark:to-slate-900">
      <span
        class="inline-flex items-center justify-center rounded-full"
        :class="emptyIcon === 'upload' ? 'h-11 w-11 bg-white/85 text-slate-500 shadow-sm dark:bg-slate-900/85 dark:text-slate-400' : ''"
      >
        <Upload v-if="emptyIcon === 'upload'" :size="22" stroke-width="1.9" />
        <ImageOff v-else :size="26" stroke-width="1.8" />
      </span>
    </div>
  </div>
</template>
