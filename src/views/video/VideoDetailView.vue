<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'
  import { useTitle } from '@vueuse/core'
  import { ArrowLeft, Pencil } from '@lucide/vue'
  import { useRoute, useRouter } from 'vue-router'
  import { getVideo } from '@/api'
  import type { VideoDetail } from '@/api/types'
  import AppButton from '@/components/AppButton.vue'
  import ErrorState from '@/components/ErrorState.vue'
  import LoadingBlock from '@/components/LoadingBlock.vue'
  import { canManageContainer } from '@/composables/resourceAccess'
  import { useSignStore } from '@/stores/sign'
  import VideoHeroPanel from '@/views/video/components/VideoHeroPanel.vue'
  import VideoPartPanel from '@/views/video/components/VideoPartPanel.vue'
  import VideoSeasonPanel from '@/views/video/components/VideoSeasonPanel.vue'

  const route = useRoute()
  const router = useRouter()
  const sign = useSignStore()
  const item = ref<VideoDetail | null>(null)
  const loading = ref(false)
  const error = ref('')
  const pageTitle = useTitle('todb')
  const canEditVideo = computed(() => canManageContainer(item.value?.is_can_edit, item.value?.is_lock, sign))

  async function load() {
    loading.value = true
    error.value = ''

    try {
      item.value = await getVideo(String(route.params.id))
      pageTitle.value = `${item.value.video_title} | todb`
    } catch (err) {
      error.value = err instanceof Error ? err.message : '请求失败'
    } finally {
      loading.value = false
    }
  }

  onMounted(() => {
    void load()
  })
</script>

<template>
  <div class="grid gap-5">
    <div class="flex items-center justify-between gap-3">
      <AppButton variant="ghost" @click="router.back()">
        <ArrowLeft :size="16" />
        返回视频
      </AppButton>
      <AppButton v-if="item && canEditVideo" :to="`/video/${item.video_id}/edit`" variant="primary">
        <Pencil :size="16" />
        编辑
      </AppButton>
    </div>

    <LoadingBlock v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="load" />

    <template v-else-if="item">
      <VideoHeroPanel :item="item" :can-edit="canEditVideo" />

      <VideoSeasonPanel :video-id="item.video_id" :video-type="item.video_type" :can-edit="canEditVideo" />
      <VideoPartPanel
        v-if="item.video_type === 'movie'"
        :video-id="item.video_id"
        target-type="movie"
        :target-value="item.video_id"
        title="电影分段"
        :can-edit="canEditVideo"
        :initial-count="item.parts_count"
      />
    </template>
  </div>
</template>
