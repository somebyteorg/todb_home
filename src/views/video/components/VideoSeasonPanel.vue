<script setup lang="ts">
  import { computed, onMounted, ref, watch } from 'vue'
  import { ChevronDown, ChevronRight, Images, ListVideo, Pencil, Plus, Save, Trash2 } from '@lucide/vue'
  import { useMediaQuery } from '@vueuse/core'
  import dayjs from 'dayjs'
  import { createVideoEpisodes, deleteVideoEpisode, deleteVideoSeason, getVideoEpisodes, getVideoSeasons, saveVideoEpisode, saveVideoSeason } from '@/api'
  import type { VideoEpisode, VideoSeason } from '@/api/types'
  import AppButton from '@/components/AppButton.vue'
  import AppImage from '@/components/AppImage.vue'
  import AppModal from '@/components/AppModal.vue'
  import AppTooltip from '@/components/AppTooltip.vue'
  import ClearableInput from '@/components/ClearableInput.vue'
  import FormField from '@/components/FormField.vue'
  import ImageLibraryPanel from '@/components/ImageLibraryPanel.vue'
  import ImageUploadField from '@/components/ImageUploadField.vue'
  import LockButton from '@/components/LockButton.vue'
  import SectionPanel from '@/components/SectionPanel.vue'
  import StatusPill from '@/components/StatusPill.vue'
  import { useConfirm } from '@/composables/confirm'
  import { formatRuntime } from '@/composables/format'
  import { canManageContainer, canManageResource } from '@/composables/resourceAccess'
  import { relationTypes } from '@/config/relation'
  import { useSignStore } from '@/stores/sign'
  import VideoPartPanel from '@/views/video/components/VideoPartPanel.vue'

  const props = defineProps<{
    videoId: string | number
    videoType: string
    canEdit?: boolean
  }>()

  type BatchEpisodeDraft = {
    episode_number: number
    episode_title: string
    date_air: string
    runtime: number | null
  }

  const sign = useSignStore()
  const { confirm } = useConfirm()
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const seasons = ref<VideoSeason[]>([])
  const episodes = ref<VideoEpisode[]>([])
  const selectedSeason = ref<number | null>(null)
  const selectedEpisode = ref<VideoEpisode | null>(null)
  const loadingEpisodes = ref(false)
  const seasonModalOpen = ref(false)
  const episodeModalOpen = ref(false)
  const batchModalOpen = ref(false)
  const seasonImageModalOpen = ref(false)
  const episodeImageModalOpen = ref(false)
  const expandedEpisodeId = ref<number | null>(null)
  const saving = ref(false)
  const batchError = ref('')
  const seasonsLoaded = ref(false)

  const currentSeason = computed(() => seasons.value.find((season) => season.season_number === selectedSeason.value))
  const seasonForm = ref({
    season_number: 1,
    season_title: '',
    season_description: '',
    origin_title: null as string | null,
    date_air: '',
    image_poster: null as string | null,
  })
  const episodeForm = ref({
    episode_number: 1,
    episode_title: '',
    episode_description: '',
    origin_title: null as string | null,
    date_air: '',
    runtime: null as number | null,
    image_poster: null as string | null,
  })
  const batchForm = ref({
    start_number: 1,
    count: 6,
    title_prefix: '第',
    first_date: '',
    episodes_per_release: 1,
    interval_days: 7,
    default_runtime: null as number | null,
  })
  const batchRows = ref<BatchEpisodeDraft[]>([])
  const episodeTableColumnCount = computed(() => 6)
  const canManageContent = computed(() => canManageContainer(props.canEdit, false, sign))
  const canManageCurrentSeason = computed(() => (currentSeason.value ? canManageSeason(currentSeason.value) : canManageContent.value))
  const canEditCurrentSeasonImages = computed(() => (currentSeason.value ? canManageSeason(currentSeason.value) : false))
  const canEditSelectedEpisodeImages = computed(() => (selectedEpisode.value ? canManageEpisode(selectedEpisode.value) : false))

  function scheduledDate(index: number) {
    if (!batchForm.value.first_date) {
      return ''
    }

    const firstDate = dayjs(batchForm.value.first_date)

    if (!firstDate.isValid()) {
      return ''
    }

    const episodesPerRelease = Math.max(1, Number(batchForm.value.episodes_per_release) || 1)
    const intervalDays = Math.max(0, Number(batchForm.value.interval_days) || 0)
    const releaseIndex = Math.floor(index / episodesPerRelease)

    return firstDate.add(releaseIndex * intervalDays, 'day').format('YYYY-MM-DD')
  }

  function generateBatchRows() {
    const startNumber = Math.max(0, Number(batchForm.value.start_number) || 0)
    const count = Math.max(0, Math.min(100, Number(batchForm.value.count) || 0))
    const prefix = batchForm.value.title_prefix || ''
    const defaultRuntime = batchForm.value.default_runtime === null ? null : Number(batchForm.value.default_runtime)

    batchRows.value = Array.from({ length: count }, (_, index) => {
      const episodeNumber = startNumber + index

      return {
        episode_number: episodeNumber,
        episode_title: `${prefix}${episodeNumber}集`,
        date_air: scheduledDate(index),
        runtime: defaultRuntime,
      }
    })
  }

  function normalizeRuntime(value: number | null | undefined) {
    if (value === null || value === undefined) {
      return null
    }

    return Math.min(60000, Math.max(0, Number(value) || 0))
  }

  function canManageSeason(season: VideoSeason) {
    return canManageResource(season, props.canEdit, sign)
  }

  function canManageEpisode(episode: VideoEpisode) {
    return canManageResource(episode, props.canEdit, sign)
  }

  async function loadSeasons(preferredSeason?: number | null) {
    if (props.videoType !== 'tv') {
      return
    }

    seasons.value = await getVideoSeasons(props.videoId)
    seasonsLoaded.value = true

    const wantedSeason = preferredSeason ?? selectedSeason.value
    selectedSeason.value = seasons.value.some((season) => season.season_number === wantedSeason) ? wantedSeason : (seasons.value[0]?.season_number ?? null)
  }

  async function refreshSeasons(preferredSeason?: number | null) {
    await loadSeasons(preferredSeason)
  }

  async function loadEpisodes(preferredEpisodeNumber?: number | null) {
    if (selectedSeason.value === null) {
      episodes.value = []
      selectedEpisode.value = null
      return
    }

    loadingEpisodes.value = true

    try {
      episodes.value = await getVideoEpisodes(props.videoId, selectedSeason.value)
      const wantedEpisode = preferredEpisodeNumber ?? selectedEpisode.value?.episode_number ?? null
      selectedEpisode.value = episodes.value.find((episode) => episode.episode_number === wantedEpisode) || episodes.value[0] || null
    } finally {
      loadingEpisodes.value = false
    }
  }

  async function refreshEpisodes(preferredEpisodeNumber?: number | null) {
    await loadEpisodes(preferredEpisodeNumber)
  }

  function newSeason() {
    seasonForm.value = {
      season_number: seasons.value.length + 1,
      season_title: '',
      season_description: '',
      origin_title: null,
      date_air: '',
      image_poster: null,
    }
    seasonModalOpen.value = true
  }

  function editSeason(season: VideoSeason) {
    seasonForm.value = {
      season_number: season.season_number,
      season_title: season.season_title,
      season_description: season.season_description,
      origin_title: season.origin_title,
      date_air: season.date_air,
      image_poster: season.image_poster,
    }
    seasonModalOpen.value = true
  }

  async function saveSeason() {
    saving.value = true

    try {
      const nextSeasonNumber = Number(seasonForm.value.season_number)
      await saveVideoSeason(props.videoId, seasonForm.value)
      seasonModalOpen.value = false
      await refreshSeasons(nextSeasonNumber)
    } finally {
      saving.value = false
    }
  }

  async function removeSeason(season: VideoSeason) {
    const ok = await confirm({
      title: '删除季',
      message: `确定删除“${season.season_title}”吗？`,
      confirmText: '删除',
      tone: 'danger',
    })

    if (!ok) {
      return
    }

    await deleteVideoSeason(props.videoId, season.season_number)
    await refreshSeasons()
  }

  function newEpisode() {
    episodeForm.value = {
      episode_number: episodes.value.length + 1,
      episode_title: '',
      episode_description: '',
      origin_title: null,
      date_air: currentSeason.value?.date_air || '',
      runtime: null,
      image_poster: null,
    }
    episodeModalOpen.value = true
  }

  function selectEpisode(episode: VideoEpisode) {
    selectedEpisode.value = episode
    episodeImageModalOpen.value = true
  }

  function toggleEpisodeParts(episode: VideoEpisode) {
    selectedEpisode.value = episode
    expandedEpisodeId.value = expandedEpisodeId.value === episode.episode_id ? null : episode.episode_id
  }

  function newBatchEpisodes() {
    const maxEpisodeNumber = episodes.value.reduce((max, episode) => Math.max(max, episode.episode_number), 0)
    batchForm.value = {
      start_number: maxEpisodeNumber + 1,
      count: 6,
      title_prefix: '第',
      first_date: currentSeason.value?.date_air || '',
      episodes_per_release: 1,
      interval_days: 7,
      default_runtime: null,
    }
    generateBatchRows()
    batchError.value = ''
    batchModalOpen.value = true
  }

  function editEpisode(episode: VideoEpisode) {
    episodeForm.value = {
      episode_number: episode.episode_number,
      episode_title: episode.episode_title,
      episode_description: episode.episode_description,
      origin_title: episode.origin_title,
      date_air: episode.date_air,
      runtime: episode.runtime,
      image_poster: episode.image_poster,
    }
    episodeModalOpen.value = true
  }

  async function saveBatchEpisodes() {
    if (selectedSeason.value === null) {
      return
    }

    if (batchRows.value.length === 0) {
      batchError.value = '请填写要新增的集数。'
      return
    }

    if (batchRows.value.some((item) => !item.episode_title.trim())) {
      batchError.value = '请补齐每一集的标题。'
      return
    }

    saving.value = true
    batchError.value = ''

    try {
      const payload = batchRows.value.map((item) => ({
        episode_number: item.episode_number,
        episode_title: item.episode_title.trim(),
        date_air: item.date_air,
        runtime: normalizeRuntime(item.runtime),
      }))
      const result = await createVideoEpisodes(props.videoId, selectedSeason.value, payload)
      const firstCreatedEpisode = result[0]?.episode_number ?? batchRows.value[0]?.episode_number
      batchModalOpen.value = false
      await refreshEpisodes(firstCreatedEpisode)
    } finally {
      saving.value = false
    }
  }

  async function saveEpisode() {
    if (selectedSeason.value === null) {
      return
    }

    saving.value = true

    try {
      const nextEpisodeNumber = Number(episodeForm.value.episode_number)
      await saveVideoEpisode(props.videoId, selectedSeason.value, {
        ...episodeForm.value,
        runtime: normalizeRuntime(episodeForm.value.runtime),
      })
      episodeModalOpen.value = false
      await refreshEpisodes(nextEpisodeNumber)
    } finally {
      saving.value = false
    }
  }

  async function removeEpisode(episode: VideoEpisode) {
    if (selectedSeason.value === null) {
      return
    }

    const ok = await confirm({
      title: '删除集',
      message: `确定删除“${episode.episode_title}”吗？`,
      confirmText: '删除',
      tone: 'danger',
    })

    if (!ok) {
      return
    }

    await deleteVideoEpisode(props.videoId, selectedSeason.value, episode.episode_number)
    await refreshEpisodes()
  }

  function updateEpisodePartsCount(episodeId: number, count: number) {
    const episode = episodes.value.find((item) => item.episode_id === episodeId)

    if (episode) {
      episode.parts_count = count
    }
  }

  watch(selectedSeason, () => {
    if (!seasonsLoaded.value) {
      return
    }

    expandedEpisodeId.value = null
    void loadEpisodes()
  })

  watch(
    () => [
      batchForm.value.start_number,
      batchForm.value.count,
      batchForm.value.title_prefix,
      batchForm.value.first_date,
      batchForm.value.episodes_per_release,
      batchForm.value.interval_days,
      batchForm.value.default_runtime,
    ],
    () => {
      if (batchModalOpen.value) {
        generateBatchRows()
      }
    },
  )

  onMounted(async () => {
    await loadSeasons()
  })
</script>

<template>
  <SectionPanel v-if="videoType === 'tv'" title="季与集" description="按季查看剧集结构，单集也可以继续维护分段。">
    <template #actions>
      <AppButton v-if="canManageContent" size="sm" @click="newSeason">
        <Plus :size="15" />
        新增季
      </AppButton>
    </template>

    <div v-if="seasons.length" class="grid gap-4">
      <div class="flex gap-2 overflow-x-auto pb-1">
        <button
          v-for="season in seasons"
          :key="season.season_id"
          type="button"
          class="inline-flex shrink-0 items-center gap-2 rounded-md border px-3 py-2 text-sm transition"
          :class="
            selectedSeason === season.season_number
              ? 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-400/40 dark:bg-sky-500/15 dark:text-sky-200'
              : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
          "
          @click="selectedSeason = season.season_number"
        >
          第 {{ season.season_number }} 季
          <StatusPill>{{ season.episode_count }} 集</StatusPill>
        </button>
      </div>

      <div v-if="currentSeason" class="grid grid-cols-[76px_1fr] gap-3 rounded-md border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/45 sm:grid-cols-[96px_1fr]">
        <AppImage :src="currentSeason.image_poster" :alt="currentSeason.season_title" class="w-[76px] rounded-md sm:w-24" />
        <div class="min-w-0">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <h3 class="flex min-w-0 items-center gap-2 text-sm font-semibold text-slate-950">
              <LockButton :relation-type="relationTypes.videoSeason" :relation-id="currentSeason.season_id" :locked="currentSeason.is_lock" @change="currentSeason.is_lock = $event" />
              <span class="min-w-0 truncate">{{ currentSeason.season_title }}</span>
            </h3>
            <div class="flex gap-1">
              <AppButton size="sm" variant="ghost" @click="seasonImageModalOpen = true">
                <Images :size="14" />
              </AppButton>
              <AppButton v-if="canManageSeason(currentSeason)" size="sm" variant="ghost" @click="editSeason(currentSeason)">
                <Pencil :size="14" />
              </AppButton>
              <AppButton v-if="canManageSeason(currentSeason)" size="sm" variant="danger" @click="removeSeason(currentSeason)">
                <Trash2 :size="14" />
              </AppButton>
            </div>
          </div>
          <p class="mt-1 text-xs text-slate-500">{{ currentSeason.date_air }}</p>
          <p class="mt-2 line-clamp-3 text-sm leading-5 text-slate-600">{{ currentSeason.season_description || '暂无简介' }}</p>
        </div>
      </div>

      <div class="flex flex-wrap justify-end gap-2">
        <AppButton v-if="canManageCurrentSeason" size="sm" @click="newBatchEpisodes">
          <Plus :size="15" />
          批量新增集
        </AppButton>
        <AppButton v-if="canManageCurrentSeason" size="sm" @click="newEpisode">
          <Plus :size="15" />
          新增集
        </AppButton>
      </div>

      <div v-if="!isDesktop" class="grid gap-3 md:hidden">
        <div v-if="loadingEpisodes" class="rounded-md border border-slate-200 bg-white px-3 py-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          正在加载剧集
        </div>
        <template v-else>
          <div v-for="episode in episodes" :key="episode.episode_id" class="rounded-md border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div :class="expandedEpisodeId === episode.episode_id ? 'bg-sky-50/60 dark:bg-sky-500/10' : ''" class="grid gap-3 p-3">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <div class="text-xs font-medium text-slate-500">第 {{ episode.episode_number }} 集</div>
                  <div class="mt-1 flex min-w-0 items-center gap-2">
                    <LockButton size="sm" :relation-type="relationTypes.videoEpisode" :relation-id="episode.episode_id" :locked="episode.is_lock" @change="episode.is_lock = $event" />
                    <span class="min-w-0 truncate text-sm font-semibold text-slate-900">{{ episode.episode_title }}</span>
                  </div>
                  <div v-if="episode.episode_description" class="mt-1 flex min-w-0 items-center gap-1 text-xs text-slate-500">
                    <span class="min-w-0 truncate">{{ episode.episode_description }}</span>
                    <AppTooltip :text="episode.episode_description" side="right" />
                  </div>
                </div>
                <div class="flex shrink-0 gap-1">
                  <AppButton size="sm" variant="ghost" @click="selectEpisode(episode)">
                    <Images :size="14" />
                  </AppButton>
                  <AppButton v-if="canManageEpisode(episode)" size="sm" variant="ghost" @click="editEpisode(episode)">
                    <Pencil :size="14" />
                  </AppButton>
                  <AppButton v-if="canManageEpisode(episode)" size="sm" variant="danger" @click="removeEpisode(episode)">
                    <Trash2 :size="14" />
                  </AppButton>
                </div>
              </div>
              <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                <span v-if="episode.date_air">{{ episode.date_air }}</span>
                <span v-if="episode.runtime">{{ formatRuntime(episode.runtime) }}</span>
                <button type="button" class="inline-flex items-center gap-1 rounded-md px-2 py-1 font-medium text-slate-600 hover:bg-slate-100 hover:text-sky-700" @click="toggleEpisodeParts(episode)">
                  <ChevronDown v-if="expandedEpisodeId === episode.episode_id" :size="14" />
                  <ChevronRight v-else :size="14" />
                  {{ episode.parts_count }} 个分段
                </button>
              </div>
            </div>
            <div v-if="expandedEpisodeId === episode.episode_id" class="border-t border-sky-100 bg-sky-50/35 p-3 dark:border-sky-400/20 dark:bg-slate-950/45">
              <VideoPartPanel
                :video-id="videoId"
                target-type="tv"
                :target-value="episode.episode_id"
                :episode-id="episode.episode_id"
                :title="`${episode.episode_title}的分段`"
                :can-edit="canManageEpisode(episode)"
                :initial-count="episode.parts_count"
                embedded
                @changed="updateEpisodePartsCount(episode.episode_id, $event)"
              />
            </div>
          </div>
          <p
            v-if="episodes.length === 0"
            class="rounded-md border border-dashed border-slate-200 bg-white p-4 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
          >
            暂无剧集。
          </p>
        </template>
      </div>

      <div v-if="isDesktop" class="hidden max-w-full overflow-x-auto rounded-md border border-slate-200 dark:border-slate-800 md:block md:overflow-visible">
        <table class="app-table w-full min-w-[760px] table-fixed divide-y divide-slate-100 text-left text-sm md:min-w-0">
          <thead class="bg-slate-50 text-xs font-semibold text-slate-500 dark:bg-slate-950/65 dark:text-slate-400">
            <tr>
              <th class="w-14 whitespace-nowrap px-3 py-2 text-center sm:w-16">集数</th>
              <th class="w-auto px-3 py-2 text-left">标题</th>
              <th class="w-28 whitespace-nowrap px-3 py-2 text-center">日期</th>
              <th class="w-25 whitespace-nowrap px-3 py-2 text-center">时长</th>
              <th class="w-16 whitespace-nowrap px-3 py-2 text-center sm:w-20">
                <span class="inline-flex items-center justify-center gap-1">
                  分段
                  <AppTooltip text="维护这一集里的片段、上下场或特别版本。" side="bottom" />
                </span>
              </th>
              <th class="w-40 whitespace-nowrap px-3 py-2 text-center">操作</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-slate-900">
            <tr v-if="loadingEpisodes">
              <td :colspan="episodeTableColumnCount" class="px-3 py-6 text-center text-slate-500">正在加载剧集</td>
            </tr>
            <template v-for="episode in episodes" v-else :key="episode.episode_id">
              <tr :class="expandedEpisodeId === episode.episode_id ? 'bg-sky-50/60 dark:bg-sky-500/10' : ''">
                <td class="px-3 py-2 text-left text-slate-500">{{ episode.episode_number }}</td>
                <td class="min-w-0 px-3 py-2 text-left">
                  <div class="flex min-w-0 items-center gap-2">
                    <LockButton size="sm" :relation-type="relationTypes.videoEpisode" :relation-id="episode.episode_id" :locked="episode.is_lock" @change="episode.is_lock = $event" />
                    <span class="min-w-0 truncate font-medium text-slate-900">
                      {{ episode.episode_title }}
                    </span>
                  </div>
                  <div v-if="episode.episode_description" class="mt-0.5 flex min-w-0 items-center gap-1 text-xs text-slate-500">
                    <span class="min-w-0 truncate">{{ episode.episode_description }}</span>
                    <AppTooltip :text="episode.episode_description" side="right" />
                  </div>
                </td>
                <td class="px-3 py-2 text-left text-slate-600">
                  {{ episode.date_air }}
                </td>
                <td class="px-3 py-2 text-left text-slate-600">
                  {{ episode.runtime ? formatRuntime(episode.runtime) : '' }}
                </td>
                <td class="px-3 py-2 text-left">
                  <button
                    type="button"
                    class="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-sky-700"
                    @click="toggleEpisodeParts(episode)"
                  >
                    <ChevronDown v-if="expandedEpisodeId === episode.episode_id" :size="14" />
                    <ChevronRight v-else :size="14" />
                    {{ episode.parts_count }}
                  </button>
                </td>
                <td class="whitespace-nowrap px-3 py-2">
                  <div class="flex justify-start gap-1.5 overflow-hidden">
                    <AppButton size="sm" variant="ghost" @click="selectEpisode(episode)">
                      <Images :size="14" />
                    </AppButton>
                    <AppButton v-if="canManageEpisode(episode)" size="sm" variant="ghost" @click="editEpisode(episode)">
                      <Pencil :size="14" />
                    </AppButton>
                    <AppButton v-if="canManageEpisode(episode)" size="sm" variant="danger" @click="removeEpisode(episode)">
                      <Trash2 :size="14" />
                    </AppButton>
                  </div>
                </td>
              </tr>
              <tr v-if="expandedEpisodeId === episode.episode_id" class="bg-sky-50/40 dark:bg-slate-950/45">
                <td :colspan="episodeTableColumnCount" class="px-3 py-3">
                  <VideoPartPanel
                    :video-id="videoId"
                    target-type="tv"
                    :target-value="episode.episode_id"
                    :episode-id="episode.episode_id"
                    :title="`${episode.episode_title}的分段`"
                    :can-edit="canManageEpisode(episode)"
                    :initial-count="episode.parts_count"
                    embedded
                    @changed="updateEpisodePartsCount(episode.episode_id, $event)"
                  />
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </div>
    <div v-else class="flex items-center gap-2 text-sm text-slate-500">
      <ListVideo :size="16" />
      暂无季资料。
    </div>

    <AppModal :open="seasonModalOpen" title="编辑季" description="维护这一季的标题、简介和海报。" size="lg" @close="seasonModalOpen = false">
      <div class="grid gap-5">
        <div class="grid gap-4 rounded-md border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/45 sm:grid-cols-2">
          <FormField label="季数" required>
            <ClearableInput v-model="seasonForm.season_number" required type="number" min="0" />
          </FormField>
          <FormField label="播出日期">
            <ClearableInput v-model="seasonForm.date_air" type="date" />
          </FormField>
          <FormField label="标题" required>
            <ClearableInput v-model="seasonForm.season_title" required />
          </FormField>
          <FormField label="原始标题">
            <ClearableInput v-model="seasonForm.origin_title" />
          </FormField>
        </div>
        <FormField label="海报">
          <ImageUploadField v-model="seasonForm.image_poster" label="季海报" ratio="poster" dense />
        </FormField>
        <FormField label="简介">
          <ClearableInput v-model="seasonForm.season_description" multiline :rows="5" :maxlength="2000" show-count />
        </FormField>
        <div class="flex justify-end gap-2">
          <AppButton variant="ghost" @click="seasonModalOpen = false">取消</AppButton>
          <AppButton variant="primary" :disabled="saving" @click="saveSeason">
            <Save :size="15" />
            保存季
          </AppButton>
        </div>
      </div>
    </AppModal>

    <AppModal :open="episodeModalOpen" title="编辑集" description="维护这一集的标题、简介、时长和海报。" size="lg" @close="episodeModalOpen = false">
      <div class="grid gap-5">
        <div class="grid gap-4 rounded-md border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/45 md:grid-cols-3">
          <FormField label="集数" required>
            <ClearableInput v-model="episodeForm.episode_number" required type="number" min="0" />
          </FormField>
          <FormField label="播出日期">
            <ClearableInput v-model="episodeForm.date_air" type="date" />
          </FormField>
          <FormField label="时长" hint="填写分钟数。">
            <ClearableInput v-model="episodeForm.runtime" type="number" min="0" max="60000" />
          </FormField>
          <div class="grid gap-4 md:col-span-3 md:grid-cols-2">
            <FormField label="标题" required>
              <ClearableInput v-model="episodeForm.episode_title" required />
            </FormField>
            <FormField label="原始标题">
              <ClearableInput v-model="episodeForm.origin_title" />
            </FormField>
          </div>
        </div>
        <FormField label="海报">
          <ImageUploadField v-model="episodeForm.image_poster" label="集海报" ratio="backdrop" dense />
        </FormField>
        <FormField label="简介">
          <ClearableInput v-model="episodeForm.episode_description" multiline :rows="5" :maxlength="2000" show-count />
        </FormField>
        <div class="flex justify-end gap-2">
          <AppButton variant="ghost" @click="episodeModalOpen = false">取消</AppButton>
          <AppButton variant="primary" :disabled="saving" @click="saveEpisode">
            <Save :size="15" />
            保存集
          </AppButton>
        </div>
      </div>
    </AppModal>

    <AppModal :open="batchModalOpen" title="批量新增集" description="按播放节奏生成集列表，再按需调整每集标题、日期和时长。" size="xl" @close="batchModalOpen = false">
      <div class="grid gap-4">
        <div v-if="currentSeason" class="rounded-md border border-sky-100 bg-sky-50 px-3 py-2 text-sm text-sky-800 dark:border-sky-400/25 dark:bg-sky-500/10 dark:text-sky-200">
          当前季：第 {{ currentSeason.season_number }} 季 · {{ currentSeason.season_title }}
        </div>
        <div class="grid gap-4 md:grid-cols-4">
          <FormField label="起始集数" required>
            <ClearableInput v-model="batchForm.start_number" required type="number" min="0" />
          </FormField>
          <FormField label="新增数量" required>
            <ClearableInput v-model="batchForm.count" required type="number" min="1" />
          </FormField>
          <FormField label="标题前缀" hint="默认会生成“第1集、 第2集”这样的标题。">
            <ClearableInput v-model="batchForm.title_prefix" />
          </FormField>
          <FormField label="默认时长" hint="填写分钟数，可在下方单独改。">
            <ClearableInput v-model="batchForm.default_runtime" type="number" min="0" max="60000" />
          </FormField>
        </div>
        <div class="grid gap-4 md:grid-cols-3">
          <FormField label="首播日期">
            <ClearableInput v-model="batchForm.first_date" type="date" />
          </FormField>
          <FormField label="每次播出集数" hint="例如每天两集就填写 2。">
            <ClearableInput v-model="batchForm.episodes_per_release" type="number" min="1" />
          </FormField>
          <FormField label="间隔天数" hint="例如每周播出就填写 7，同一天播出填写 0。">
            <ClearableInput v-model="batchForm.interval_days" type="number" min="0" />
          </FormField>
        </div>

        <div v-if="batchRows.length" class="overflow-auto rounded-md border border-slate-200 dark:border-slate-800">
          <table class="app-table min-w-full divide-y divide-slate-100 text-left text-sm">
            <thead class="bg-slate-50 text-xs font-semibold text-slate-500 dark:bg-slate-950/65 dark:text-slate-400">
              <tr>
                <th class="w-20 px-3 py-2">集数</th>
                <th class="min-w-56 px-3 py-2 text-left">标题</th>
                <th class="w-44 px-3 py-2">播放日期</th>
                <th class="w-36 px-3 py-2">时长</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-slate-900">
              <tr v-for="episode in batchRows" :key="episode.episode_number">
                <td class="px-3 py-2 text-slate-500">{{ episode.episode_number }}</td>
                <td class="px-3 py-2">
                  <ClearableInput v-model="episode.episode_title" />
                </td>
                <td class="px-3 py-2">
                  <ClearableInput v-model="episode.date_air" type="date" />
                </td>
                <td class="px-3 py-2">
                  <ClearableInput v-model="episode.runtime" type="number" min="0" max="60000" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div
          v-if="batchRows.length"
          class="flex justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950/45 dark:text-slate-400"
        >
          <span>共 {{ batchRows.length }} 集。</span>
          <span>修改上方规则会重新生成列表。</span>
        </div>
        <p v-if="batchError" class="text-sm text-rose-600">{{ batchError }}</p>
        <div class="flex justify-end gap-2">
          <AppButton variant="ghost" @click="batchModalOpen = false">取消</AppButton>
          <AppButton variant="primary" :disabled="saving" @click="saveBatchEpisodes">
            <Save :size="15" />
            新增这些集
          </AppButton>
        </div>
      </div>
    </AppModal>

    <AppModal :open="seasonImageModalOpen" title="季图片" size="xl" @close="seasonImageModalOpen = false">
      <ImageLibraryPanel
        v-if="currentSeason"
        :relation-type="relationTypes.videoSeason"
        :relation-id="currentSeason.season_id"
        :types="['poster', 'backdrop']"
        :can-edit="canEditCurrentSeasonImages"
      />
    </AppModal>

    <AppModal :open="episodeImageModalOpen" title="集图片" size="xl" @close="episodeImageModalOpen = false">
      <ImageLibraryPanel
        v-if="selectedEpisode"
        :relation-type="relationTypes.videoEpisode"
        :relation-id="selectedEpisode.episode_id"
        :types="['poster', 'backdrop']"
        :can-edit="canEditSelectedEpisodeImages"
      />
    </AppModal>
  </SectionPanel>
</template>
