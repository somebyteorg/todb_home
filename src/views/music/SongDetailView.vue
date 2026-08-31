<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'
  import { useTitle } from '@vueuse/core'
  import { ArrowLeft, Calendar, Clock, Disc3, Pencil } from '@lucide/vue'
  import { useRoute, useRouter } from 'vue-router'
  import { getSong } from '@/api'
  import type { SongDetail } from '@/api/types'
  import AppButton from '@/components/AppButton.vue'
  import AppModal from '@/components/AppModal.vue'
  import CopyIdBadge from '@/components/CopyIdBadge.vue'
  import DetailHero from '@/components/DetailHero.vue'
  import ErrorState from '@/components/ErrorState.vue'
  import ImageLibraryPanel from '@/components/ImageLibraryPanel.vue'
  import LoadingBlock from '@/components/LoadingBlock.vue'
  import SectionPanel from '@/components/SectionPanel.vue'
  import { canManageContainer } from '@/composables/resourceAccess'
  import { relationTypes } from '@/config/relation'
  import { useSignStore } from '@/stores/sign'
  import MusicDetailActions from '@/views/music/components/MusicDetailActions.vue'
  import { musicDurationText, musicPeopleNames } from '@/views/music/musicFormat'

  const route = useRoute()
  const router = useRouter()
  const sign = useSignStore()
  const song = ref<SongDetail | null>(null)
  const loading = ref(false)
  const error = ref('')
  const pageTitle = useTitle('todb')
  const imageModalOpen = ref(false)
  const canEditSong = computed(() => canManageContainer(song.value?.is_can_edit ?? undefined, song.value?.is_lock, sign))
  const artistText = computed(() => musicPeopleNames(song.value?.person_artists))

  async function load() {
    loading.value = true
    error.value = ''

    try {
      song.value = await getSong(String(route.params.id))
      pageTitle.value = `${song.value.name} | todb`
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
        返回歌曲
      </AppButton>
      <AppButton v-if="song && canEditSong" :to="`/music/song/${song.song_id}/edit`" variant="primary">
        <Pencil :size="16" />
        编辑
      </AppButton>
    </div>

    <LoadingBlock v-if="loading" />
    <ErrorState v-else-if="error" :message="error" @retry="load" />

    <template v-else-if="song">
      <DetailHero :title="song.name" :subtitle="song.tagline" :description="song.description" empty-description="" :poster="song.image_poster">
        <template #actions>
          <MusicDetailActions
            :relation-type="relationTypes.musicSong"
            :relation-id="song.song_id"
            :can-edit="canEditSong"
            :locked="song.is_lock"
            @open-images="imageModalOpen = true"
            @change-lock="song.is_lock = $event"
          />
        </template>
        <template #poster-corner>
          <span v-if="song.is_adult" class="rounded bg-rose-600/90 px-2 py-1 text-[11px] font-semibold leading-none text-white shadow-sm">成人</span>
        </template>
        <template #title-extra>
          <p v-if="artistText" class="text-sm text-slate-500 dark:text-slate-400">{{ artistText }}</p>
        </template>
        <template #meta>
          <CopyIdBadge prefix="todbms" :id="song.song_id" />
          <span v-if="song.release_date" class="inline-flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300">
            <Calendar :size="15" />
            {{ song.release_date }}
          </span>
          <span v-if="song.duration" class="inline-flex items-center gap-1 text-sm text-slate-600 dark:text-slate-300">
            <Clock :size="15" />
            {{ musicDurationText(song.duration) }}
          </span>
          <span v-if="song.isrc" class="text-sm text-slate-600 dark:text-slate-300">isrc {{ song.isrc }}</span>
        </template>
      </DetailHero>

      <SectionPanel title="所属专辑">
        <div v-if="song.albums.length" class="grid gap-2">
          <RouterLink
            v-for="album in song.albums"
            :key="album.id"
            :to="`/music/album/${album.id}`"
            class="flex items-center gap-2 rounded-md border border-slate-100 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 hover:text-sky-700 dark:border-slate-800 dark:bg-slate-950/45 dark:text-slate-200 dark:hover:text-sky-300"
          >
            <Disc3 :size="15" class="text-slate-400" />
            {{ album.name }}
          </RouterLink>
        </div>
        <p v-else class="text-sm text-slate-500">暂无所属专辑。</p>
      </SectionPanel>

      <AppModal :open="imageModalOpen" title="更多图片" size="xl" @close="imageModalOpen = false">
        <ImageLibraryPanel :relation-type="relationTypes.musicSong" :relation-id="song.song_id" :types="['poster']" :can-edit="canEditSong" />
      </AppModal>
    </template>
  </div>
</template>
