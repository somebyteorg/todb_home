<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { Calendar, Clock, Globe2, Images, Languages } from '@lucide/vue'
  import { useClipboard } from '@vueuse/core'
  import type { VideoDetail } from '@/api/types'
  import AppButton from '@/components/AppButton.vue'
  import AppModal from '@/components/AppModal.vue'
  import AppTooltip from '@/components/AppTooltip.vue'
  import DetailHero from '@/components/DetailHero.vue'
  import ExternalIdPanel from '@/components/ExternalIdPanel.vue'
  import ImageLibraryPanel from '@/components/ImageLibraryPanel.vue'
  import LockButton from '@/components/LockButton.vue'
  import PermissionBar from '@/components/PermissionBar.vue'
  import StatusPill from '@/components/StatusPill.vue'
  import { formatRuntime, formatVote } from '@/composables/format'
  import { relationTypes } from '@/config/relation'
  import { countryNames, languageNames } from '@/dict'
  import { videoStatusLabel, videoTypeLabel } from '@/dict/video'
  import VideoGenrePanel from '@/views/video/components/VideoGenrePanel.vue'
  import VideoTitlePanel from '@/views/video/components/VideoTitlePanel.vue'

  const props = defineProps<{
    item: VideoDetail
    canEdit: boolean
  }>()

  const imageModalOpen = ref(false)
  const videoCode = computed(() => `todbv-${props.item.video_id}`)
  const { copy: copyVideoCode, copied: copiedVideoCode, isSupported: isVideoCodeCopySupported } = useClipboard({ source: videoCode })

  function copyVideoCodeTag() {
    const selectedText = window.getSelection()?.toString() || ''

    if (selectedText && videoCode.value.includes(selectedText)) {
      return
    }

    if (videoCode.value && isVideoCodeCopySupported.value) {
      void copyVideoCode(videoCode.value)
    }
  }
</script>

<template>
  <DetailHero
    :title="item.video_title"
    :title-suffix="item.origin_title"
    :subtitle="item.tagline"
    :description="item.video_description"
    :poster="item.image_poster"
    :backdrop="item.image_backdrop"
    :logo="item.image_logo"
    :poster-badge="item.vote_average === null || item.vote_average === undefined ? null : formatVote(item.vote_average)"
    prominent-backdrop
  >
    <template #actions>
      <AppTooltip text="更多图片" side="bottom">
        <template #trigger>
          <AppButton size="icon" class="shadow-sm" aria-label="更多图片" @click="imageModalOpen = true">
            <Images :size="16" />
          </AppButton>
        </template>
      </AppTooltip>
      <ExternalIdPanel :relation-type="relationTypes.videoList" :relation-id="item.video_id" :can-edit="canEdit" />
      <PermissionBar compact :relation-type="relationTypes.videoList" :relation-id="item.video_id" :can-edit="canEdit" hide-lock />
      <LockButton :relation-type="relationTypes.videoList" :relation-id="item.video_id" :locked="item.is_lock" @change="item.is_lock = $event" />
    </template>
    <template #title-extra>
      <VideoTitlePanel :video-id="item.video_id" :initial-count="item.titles_count" :can-edit="canEdit" variant="inline" />
    </template>
    <template #poster-corner>
      <span class="text-[11px] font-semibold leading-none text-white drop-shadow-[0_1px_3px_rgba(15,23,42,0.9)]">{{ videoTypeLabel(item.video_type) }}</span>
      <span class="text-[11px] font-semibold leading-none text-white drop-shadow-[0_1px_3px_rgba(15,23,42,0.9)]">{{ videoStatusLabel(item.status) }}</span>
    </template>
    <template #extra>
      <VideoGenrePanel :video-id="item.video_id" :genre-ids="item.genre_ids" :can-edit="canEdit" variant="inline" />
    </template>
    <template #meta>
      <StatusPill v-if="item.is_adult" tone="rose">成人</StatusPill>
      <span
        class="inline-flex h-7 select-text items-center rounded-md border px-2.5 text-xs font-semibold transition"
        :class="copiedVideoCode ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-300 bg-slate-100 text-slate-700 hover:bg-slate-200'"
        :title="copiedVideoCode ? '已复制' : '点击复制'"
        role="button"
        tabindex="0"
        @click="copyVideoCodeTag"
        @keydown.enter.prevent="copyVideoCodeTag"
        @keydown.space.prevent="copyVideoCodeTag"
      >
        {{ videoCode }}
      </span>
      <span class="inline-flex items-center gap-1 text-sm text-slate-600">
        <Calendar :size="15" />
        {{ item.date_air }}
      </span>
      <span v-if="item.runtime !== null" class="inline-flex items-center gap-1 text-sm text-slate-600">
        <Clock :size="15" />
        {{ formatRuntime(item.runtime) }}
      </span>
      <span class="inline-flex items-center gap-1 text-sm text-slate-600">
        <Globe2 :size="15" />
        {{ countryNames(item.origin_countrys) }}
      </span>
      <span class="inline-flex items-center gap-1 text-sm text-slate-600">
        <Languages :size="15" />
        {{ languageNames(item.original_languages) }}
      </span>
    </template>
  </DetailHero>

  <AppModal :open="imageModalOpen" title="更多图片" size="xl" @close="imageModalOpen = false">
    <ImageLibraryPanel :relation-type="relationTypes.videoList" :relation-id="item.video_id" :types="['poster', 'backdrop', 'logo']" :can-edit="canEdit" />
  </AppModal>
</template>
