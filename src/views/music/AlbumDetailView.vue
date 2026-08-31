<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'
  import { useTitle } from '@vueuse/core'
  import { ArrowLeft, Calendar, Pencil } from '@lucide/vue'
  import { useRoute, useRouter } from 'vue-router'
  import { getAlbum } from '@/api'
  import type { AlbumDetail } from '@/api/types'
  import AppButton from '@/components/AppButton.vue'
  import AppModal from '@/components/AppModal.vue'
  import CopyIdBadge from '@/components/CopyIdBadge.vue'
  import DetailHero from '@/components/DetailHero.vue'
  import ErrorState from '@/components/ErrorState.vue'
  import ImageLibraryPanel from '@/components/ImageLibraryPanel.vue'
  import LoadingBlock from '@/components/LoadingBlock.vue'
  import { canManageContainer } from '@/composables/resourceAccess'
  import { relationTypes } from '@/config/relation'
  import { useSignStore } from '@/stores/sign'
  import AlbumSongPanel from '@/views/music/components/AlbumSongPanel.vue'
  import MusicDetailActions from '@/views/music/components/MusicDetailActions.vue'
  import { musicPeopleNames } from '@/views/music/musicFormat'

  const route = useRoute()
  const router = useRouter()
  const sign = useSignStore()
  const album = ref<AlbumDetail | null>(null)
  const loading = ref(false)
  const error = ref('')
  const pageTitle = useTitle('todb')
  const imageModalOpen = ref(false)
  const canEditAlbum = computed(() => canManageContainer(album.value?.is_can_edit ?? undefined, album.value?.is_lock, sign))
  const artistText = computed(() => musicPeopleNames(album.value?.person_artists))

  async function load() {
    loading.value = true
    error.value = ''

    try {
      const id = String(route.params.id)
      album.value = await getAlbum(id)
      pageTitle.value = `${album.value.name} | todb`
    } catch (err) {
      error.value = err instanceof Error ? err.message : '资料加载失败'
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
        返回音乐
      </AppButton>
      <AppButton v-if="album && canEditAlbum" :to="`/music/album/${album.album_id}/edit`" variant="primary">
        <Pencil :size="16" />
        编辑
      </AppButton>
    </div>

    <LoadingBlock v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="load" />

    <template v-else-if="album">
      <DetailHero :title="album.name" :subtitle="album.tagline || undefined" :description="album.description" empty-description="" :poster="album.image_poster">
        <template #actions>
          <MusicDetailActions
            :relation-type="relationTypes.musicAlbum"
            :relation-id="album.album_id"
            :can-edit="canEditAlbum"
            :locked="Boolean(album.is_lock)"
            @open-images="imageModalOpen = true"
            @change-lock="album.is_lock = $event"
          />
        </template>
        <template #title-extra>
          <p v-if="artistText" class="text-sm text-slate-500 dark:text-slate-400">{{ artistText }}</p>
        </template>
        <template #meta>
          <CopyIdBadge prefix="todbma" :id="album.album_id" />
          <span v-if="album.release_date" class="inline-flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300">
            <Calendar :size="15" />
            {{ album.release_date }}
          </span>
          <span v-if="album.upc" class="text-sm text-slate-600 dark:text-slate-300">upc {{ album.upc }}</span>
        </template>
      </DetailHero>

      <AlbumSongPanel :album-id="album.album_id" :count-song="album.count_song" />

      <AppModal :open="imageModalOpen" title="更多图片" size="xl" @close="imageModalOpen = false">
        <ImageLibraryPanel :relation-type="relationTypes.musicAlbum" :relation-id="album.album_id" :types="['poster']" :can-edit="canEditAlbum" />
      </AppModal>
    </template>
  </div>
</template>
