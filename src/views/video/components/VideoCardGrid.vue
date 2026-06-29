<script setup lang="ts">
  import type { VideoListItem } from '@/api/types'
  import VideoMediaCard from '@/views/video/components/VideoMediaCard.vue'

  defineProps<{
    items: VideoListItem[]
    descriptionLines?: number
  }>()
</script>

<template>
  <div class="grid gap-3 lg:grid-cols-2">
    <VideoMediaCard v-for="item in items" :key="item.video_id" :item="item" :description-lines="descriptionLines" />
  </div>
</template>
