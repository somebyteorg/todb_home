<script setup lang="ts">
  import { computed } from 'vue'
  import AppImage from '@/components/AppImage.vue'
  import { imageUrl } from '@/config/image'

  const props = defineProps<{
    title: string
    titleSuffix?: string | null
    subtitle?: string
    description?: string | null
    poster?: string | null
    backdrop?: string | null
    logo?: string | null
    posterBadge?: string | null
    prominentBackdrop?: boolean
    emptyDescription?: string
  }>()

  const logoSrc = computed(() => imageUrl(props.logo, 'logo'))
</script>

<template>
  <section class="app-surface relative overflow-hidden rounded-xl" :class="prominentBackdrop ? 'sm:min-h-[500px]' : ''">
    <div v-if="$slots.actions" class="absolute right-3 top-3 z-10 flex items-center gap-2">
      <slot name="actions" />
    </div>
    <div v-if="backdrop" class="absolute inset-0">
      <AppImage :src="backdrop" :alt="title" ratio="backdrop" :size="prominentBackdrop ? 'original' : undefined" class="h-full w-full" :class="prominentBackdrop ? 'opacity-90' : 'opacity-55'" />
      <div
        class="absolute inset-0"
        :class="
          prominentBackdrop
            ? 'bg-gradient-to-r from-white/95 via-white/65 to-white/15 dark:from-slate-900/88 dark:via-slate-900/56 dark:to-slate-900/18'
            : 'bg-gradient-to-r from-white via-white/75 to-white/45 dark:from-slate-900/90 dark:via-slate-900/62 dark:to-slate-900/32'
        "
      />
      <div
        class="absolute inset-x-0 bottom-0"
        :class="prominentBackdrop ? 'h-28 bg-gradient-to-t from-white/90 to-transparent dark:from-slate-900/82' : 'h-20 bg-gradient-to-t from-white/95 to-transparent dark:from-slate-900/88'"
      />
    </div>
    <div
      class="relative grid gap-4 p-4 sm:gap-5 sm:p-6"
      :class="[$slots.actions ? 'pt-14' : '', prominentBackdrop ? 'sm:min-h-[500px] sm:grid-cols-[280px_1fr] sm:p-8 lg:grid-cols-[320px_1fr]' : 'sm:grid-cols-[180px_1fr]']"
    >
      <div
        class="relative aspect-[2/3] w-48 max-w-full self-start overflow-hidden rounded-xl border border-white/80 bg-white shadow-md shadow-slate-950/10 dark:border-slate-700 dark:bg-slate-900 dark:shadow-black/30 sm:w-full"
      >
        <AppImage :src="poster" :alt="title" ratio="poster" class="absolute inset-0 h-full w-full bg-white dark:bg-slate-900" />
        <div v-if="$slots['poster-corner']" class="absolute left-2 top-2 z-10 flex max-w-[calc(100%-1rem)] flex-wrap items-center gap-1.5">
          <slot name="poster-corner" />
        </div>
        <div v-if="posterBadge" class="absolute right-2 top-2 inline-flex h-8 items-center gap-1 rounded-md bg-slate-950/80 px-2 text-sm font-semibold text-white">
          <slot name="poster-badge">{{ posterBadge }}</slot>
        </div>
        <div v-if="logoSrc" class="pointer-events-none absolute inset-x-3 bottom-0 flex h-1/5 items-center justify-center">
          <img :src="logoSrc" :alt="`${title} Logo`" class="block max-h-full max-w-full object-contain drop-shadow-[0_2px_5px_rgba(15,23,42,0.55)]" loading="lazy" />
        </div>
      </div>
      <div class="flex min-w-0 flex-col py-1 sm:min-h-0 sm:py-2">
        <div class="min-w-0 shrink-0" :class="prominentBackdrop ? 'pt-0 sm:pt-16 lg:pt-20' : 'pt-0 sm:pt-14'">
          <p v-if="subtitle" class="text-sm font-semibold text-sky-700 dark:text-sky-300">{{ subtitle }}</p>
          <slot name="title-line">
            <div class="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1 class="text-2xl font-semibold tracking-normal text-slate-950 dark:text-slate-50 sm:text-3xl">{{ title }}</h1>
              <span v-if="titleSuffix" class="text-sm font-medium text-slate-500 dark:text-slate-400">{{ titleSuffix }}</span>
            </div>
          </slot>
          <div v-if="$slots['title-extra']" class="mt-2 max-w-3xl">
            <slot name="title-extra" />
          </div>
        </div>

        <div class="min-w-0 flex-1" :class="prominentBackdrop ? 'py-4 sm:py-5' : 'py-4'">
          <p v-if="description || emptyDescription !== ''" class="max-w-none text-sm leading-6 text-slate-700 dark:text-slate-300" :class="prominentBackdrop ? 'sm:text-base sm:leading-7' : ''">
            {{ description || emptyDescription || '暂无简介' }}
          </p>
        </div>

        <div class="grid shrink-0 gap-3" :class="prominentBackdrop ? 'pb-3 sm:pb-5' : ''">
          <div v-if="$slots.extra" class="min-w-0">
            <slot name="extra" />
          </div>
          <div v-if="$slots.meta || $slots['bottom-actions']" class="flex flex-col gap-3 sm:flex-row sm:flex-nowrap sm:items-end">
            <div v-if="$slots.meta" class="flex min-w-0 flex-1 flex-wrap items-center gap-2">
              <slot name="meta" />
            </div>
            <div v-if="$slots['bottom-actions']" class="flex shrink-0 flex-wrap items-center justify-start gap-2 sm:justify-end">
              <slot name="bottom-actions" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
