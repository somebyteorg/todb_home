<script setup lang="ts">
  import { computed } from 'vue'
  import type { VideoListItem } from '@/api/types'
  import MediaCard from '@/components/MediaCard.vue'
  import { countryNames, languageNames } from '@/dict'
  import { videoTypeLabel } from '@/dict/video'

  const props = withDefaults(
    defineProps<{
      item: VideoListItem
      descriptionLines?: number
    }>(),
    {
      descriptionLines: 3,
    },
  )

  const description = computed(() =>
    [props.item.video_tagline, props.item.video_description]
      .map((value) => value?.trim())
      .filter(Boolean)
      .join('\n'),
  )
  const meta = computed(() => [countryNames(props.item.origin_countrys), languageNames(props.item.original_languages)].filter((value) => value !== '未填写').join(' · '))
</script>

<template>
  <MediaCard
    :to="`/video/${item.video_id}`"
    :title="item.video_title"
    :subtitle="item.origin_title || undefined"
    :description="description"
    :image="item.image_poster"
    :date="item.date_air"
    :badge="videoTypeLabel(item.video_type)"
    :score="item.vote_average"
    :adult="item.is_adult"
    adult-overlay
    :meta="meta"
    :description-lines="descriptionLines"
  />
</template>
