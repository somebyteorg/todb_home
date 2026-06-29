<script setup lang="ts">
  import { computed, onMounted, reactive, ref } from 'vue'
  import { Images, Pencil, Plus, Save, Trash2 } from '@lucide/vue'
  import { deleteVideoPart, getVideoParts, saveVideoPart } from '@/api'
  import type { VideoPart } from '@/api/types'
  import AppButton from '@/components/AppButton.vue'
  import AppModal from '@/components/AppModal.vue'
  import AppTooltip from '@/components/AppTooltip.vue'
  import ClearableInput from '@/components/ClearableInput.vue'
  import FormField from '@/components/FormField.vue'
  import ImageLibraryPanel from '@/components/ImageLibraryPanel.vue'
  import ImageUploadField from '@/components/ImageUploadField.vue'
  import LockButton from '@/components/LockButton.vue'
  import SectionPanel from '@/components/SectionPanel.vue'
  import { useConfirm } from '@/composables/confirm'
  import { formatRuntime } from '@/composables/format'
  import { canManageContainer, canManageResource } from '@/composables/resourceAccess'
  import { relationTypes } from '@/config/relation'
  import { useSignStore } from '@/stores/sign'

  const props = withDefaults(
    defineProps<{
      videoId: string | number
      targetType: 'movie' | 'tv'
      targetValue: number
      episodeId?: number | null
      title?: string
      embedded?: boolean
      canEdit?: boolean
      initialCount?: number
    }>(),
    {
      episodeId: null,
      title: '',
      embedded: false,
      canEdit: true,
    },
  )

  const emit = defineEmits<{
    changed: [count: number]
  }>()

  const sign = useSignStore()
  const { confirm } = useConfirm()
  const parts = ref<VideoPart[]>([])
  const selectedPart = ref<VideoPart | null>(null)
  const open = ref(false)
  const imageModalOpen = ref(false)
  const saving = ref(false)
  const canManageContent = computed(() => canManageContainer(props.canEdit, false, sign))
  const canEditSelectedPartImages = computed(() => (selectedPart.value ? canManagePart(selectedPart.value) : false))

  const form = reactive({
    type: props.targetType,
    value: props.targetValue,
    part_number: 1,
    part_title: '',
    part_description: '',
    origin_title: null as string | null,
    date_air: '',
    runtime: null as number | null,
    image_poster: null as string | null,
  })

  async function load() {
    parts.value = await getVideoParts(props.videoId, props.episodeId ? String(props.episodeId) : '')
  }

  async function refreshParts() {
    await load()
  }

  function normalizeRuntime(value: number | null | undefined) {
    if (value === null || value === undefined) {
      return null
    }

    return Math.min(60000, Math.max(0, Number(value) || 0))
  }

  function newPart() {
    form.type = props.targetType
    form.value = props.targetValue
    form.part_number = parts.value.length + 1
    form.part_title = ''
    form.part_description = ''
    form.origin_title = null
    form.date_air = ''
    form.runtime = null
    form.image_poster = null
    open.value = true
  }

  function editPart(part: VideoPart) {
    form.type = part.type as any
    form.value = part.value
    form.part_number = part.part_number
    form.part_title = part.part_title
    form.part_description = part.part_description
    form.origin_title = null
    form.date_air = part.date_air
    form.runtime = part.runtime
    form.image_poster = part.image_poster
    open.value = true
  }

  function selectPartImages(part: VideoPart) {
    selectedPart.value = part
    imageModalOpen.value = true
  }

  function canManagePart(part: VideoPart) {
    return canManageResource(part, props.canEdit, sign)
  }

  async function save() {
    saving.value = true

    try {
      await saveVideoPart(props.videoId, { ...form, runtime: normalizeRuntime(form.runtime) })
      open.value = false
      await refreshParts()
      emit('changed', parts.value.length)
    } finally {
      saving.value = false
    }
  }

  async function remove(part: VideoPart) {
    const ok = await confirm({
      title: '删除分段',
      message: `确定删除“${part.part_title}”吗？`,
      confirmText: '删除',
      tone: 'danger',
    })

    if (!ok) {
      return
    }

    await deleteVideoPart(props.videoId, part.part_id)
    await refreshParts()
    emit('changed', parts.value.length)
  }

  onMounted(() => {
    if (props.initialCount === undefined || props.initialCount > 0) {
      void load()
    }
  })
</script>

<template>
  <component
    :is="embedded ? 'div' : SectionPanel"
    :title="embedded ? undefined : title || '分段'"
    :description="embedded ? undefined : '电影或单集可以继续拆分为片段、上下场、加长版等结构。'"
    :class="embedded ? 'grid gap-3 rounded-md border border-sky-100 bg-sky-50/60 p-3 dark:border-sky-400/20 dark:bg-slate-950/45' : undefined"
  >
    <div v-if="embedded" class="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h4 class="text-sm font-semibold text-slate-900">{{ title || '分段' }}</h4>
      </div>
      <AppButton v-if="canManageContent" size="sm" @click="newPart">
        <Plus :size="15" />
        新增分段
      </AppButton>
    </div>
    <template #actions>
      <AppButton v-if="canManageContent && !embedded" size="sm" @click="newPart">
        <Plus :size="15" />
        新增分段
      </AppButton>
    </template>

    <div v-if="parts.length" class="grid gap-2 md:hidden">
      <div v-for="part in parts" :key="part.part_id" class="rounded-md border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <div class="text-xs font-medium text-slate-500">序号 {{ part.part_number }}</div>
            <div class="mt-1 flex min-w-0 items-center gap-2">
              <LockButton size="sm" :relation-type="relationTypes.videoPart" :relation-id="part.part_id" :locked="part.is_lock" @change="part.is_lock = $event" />
              <span class="min-w-0 truncate text-sm font-semibold text-slate-900">{{ part.part_title }}</span>
            </div>
            <div v-if="part.part_description" class="mt-1 flex min-w-0 items-center gap-1 text-xs text-slate-500">
              <span class="min-w-0 truncate">{{ part.part_description }}</span>
              <AppTooltip :text="part.part_description" side="right" />
            </div>
          </div>
          <div class="flex shrink-0 gap-1">
            <AppButton size="sm" variant="ghost" @click="selectPartImages(part)">
              <Images :size="14" />
            </AppButton>
            <AppButton v-if="canManagePart(part)" size="sm" variant="ghost" @click="editPart(part)">
              <Pencil :size="14" />
            </AppButton>
            <AppButton v-if="canManagePart(part)" size="sm" variant="danger" @click="remove(part)">
              <Trash2 :size="14" />
            </AppButton>
          </div>
        </div>
        <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
          <span v-if="part.date_air">{{ part.date_air }}</span>
          <span v-if="part.runtime">{{ formatRuntime(part.runtime) }}</span>
        </div>
      </div>
    </div>

    <div v-if="parts.length" class="hidden max-w-full overflow-x-auto rounded-md border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:block md:overflow-visible">
      <table class="app-table w-full min-w-[640px] table-fixed divide-y divide-slate-100 text-left text-sm md:min-w-0">
        <thead class="bg-slate-50 text-xs font-semibold text-slate-500 dark:bg-slate-950/65 dark:text-slate-400">
          <tr>
            <th class="w-16 whitespace-nowrap px-3 py-2 text-center sm:w-20">序号</th>
            <th class="w-auto px-3 py-2 text-left">标题</th>
            <th class="w-28 whitespace-nowrap px-3 py-2 text-center">日期</th>
            <th class="w-25 whitespace-nowrap px-3 py-2 text-center">时长</th>
            <th class="w-40 whitespace-nowrap px-3 py-2 text-center">操作</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-slate-900">
          <tr v-for="part in parts" :key="part.part_id">
            <td class="px-3 py-2 text-left text-slate-500">{{ part.part_number }}</td>
            <td class="min-w-0 px-3 py-2 text-left">
              <div class="flex min-w-0 items-center gap-2">
                <LockButton size="sm" :relation-type="relationTypes.videoPart" :relation-id="part.part_id" :locked="part.is_lock" @change="part.is_lock = $event" />
                <span class="min-w-0 truncate font-medium text-slate-900">
                  {{ part.part_title }}
                </span>
              </div>
              <div v-if="part.part_description" class="mt-0.5 flex min-w-0 items-center gap-1 text-xs text-slate-500">
                <span class="min-w-0 truncate">{{ part.part_description }}</span>
                <AppTooltip :text="part.part_description" side="right" />
              </div>
            </td>
            <td class="px-3 py-2 text-left text-slate-600">
              {{ part.date_air }}
            </td>
            <td class="px-3 py-2 text-left text-slate-600">
              {{ part.runtime ? formatRuntime(part.runtime) : '' }}
            </td>
            <td class="whitespace-nowrap px-3 py-2">
              <div class="flex justify-start gap-1.5 overflow-hidden">
                <AppButton size="sm" variant="ghost" @click="selectPartImages(part)">
                  <Images :size="14" />
                </AppButton>
                <AppButton v-if="canManagePart(part)" size="sm" variant="ghost" @click="editPart(part)">
                  <Pencil :size="14" />
                </AppButton>
                <AppButton v-if="canManagePart(part)" size="sm" variant="danger" @click="remove(part)">
                  <Trash2 :size="14" />
                </AppButton>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else class="text-sm text-slate-500">暂无分段。</p>

    <AppModal :open="open" title="编辑分段" description="维护这个视频中的一个分段。" size="lg" @close="open = false">
      <div class="grid gap-5">
        <div class="grid gap-4 rounded-md border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/45 md:grid-cols-3">
          <FormField label="序号" required>
            <ClearableInput v-model="form.part_number" required type="number" min="1" />
          </FormField>
          <FormField label="播出日期">
            <ClearableInput v-model="form.date_air" type="date" />
          </FormField>
          <FormField label="时长" hint="填写分钟数。">
            <ClearableInput v-model="form.runtime" type="number" min="0" max="60000" />
          </FormField>
          <div class="grid gap-4 md:col-span-3 md:grid-cols-2">
            <FormField label="标题" required>
              <ClearableInput v-model="form.part_title" required />
            </FormField>
            <FormField label="原始标题">
              <ClearableInput v-model="form.origin_title" />
            </FormField>
          </div>
        </div>
        <FormField label="海报">
          <ImageUploadField v-model="form.image_poster" label="分段海报" ratio="poster" dense />
        </FormField>
        <FormField label="简介">
          <ClearableInput v-model="form.part_description" multiline :rows="5" :maxlength="2000" show-count />
        </FormField>
        <div class="flex justify-end gap-2">
          <AppButton variant="ghost" @click="open = false">取消</AppButton>
          <AppButton variant="primary" :disabled="saving" @click="save">
            <Save :size="15" />
            保存分段
          </AppButton>
        </div>
      </div>
    </AppModal>

    <AppModal :open="imageModalOpen" title="分段图片" size="xl" @close="imageModalOpen = false">
      <ImageLibraryPanel v-if="selectedPart" :relation-type="relationTypes.videoPart" :relation-id="selectedPart.part_id" :types="['poster', 'backdrop']" :can-edit="canEditSelectedPartImages" />
    </AppModal>
  </component>
</template>
