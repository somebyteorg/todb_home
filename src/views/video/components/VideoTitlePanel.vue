<script setup lang="ts">
  import { computed, onMounted, ref } from 'vue'
  import { Pencil, Plus, Trash2 } from '@lucide/vue'
  import { createVideoTitle, deleteVideoTitle, getVideoTitles } from '@/api'
  import type { VideoTitle } from '@/api/types'
  import AppModal from '@/components/AppModal.vue'
  import AppButton from '@/components/AppButton.vue'
  import ClearableInput from '@/components/ClearableInput.vue'
  import LockButton from '@/components/LockButton.vue'
  import SectionPanel from '@/components/SectionPanel.vue'
  import { useConfirm } from '@/composables/confirm'
  import { canManageResource } from '@/composables/resourceAccess'
  import { relationTypes } from '@/config/relation'
  import { useSignStore } from '@/stores/sign'

  const props = defineProps<{
    videoId: string | number
    canEdit?: boolean
    variant?: 'panel' | 'inline'
    initialCount?: number
  }>()

  const sign = useSignStore()
  const { confirm } = useConfirm()
  const titles = ref<VideoTitle[]>([])
  const title = ref('')
  const loading = ref(false)
  const open = ref(false)
  const loaded = ref(false)
  const visibleTitles = computed(() => titles.value.slice(0, 3))
  const visibleTitleText = computed(() => visibleTitles.value.map((item) => item.title).join(' / '))
  const hiddenTitleCount = computed(() => Math.max(0, titles.value.length - visibleTitles.value.length))

  async function load() {
    titles.value = await getVideoTitles(props.videoId)
    loaded.value = true
  }

  function openEditor() {
    open.value = true

    if (props.initialCount === undefined && !loaded.value) {
      void load()
    }
  }

  function canRemoveTitle(item: VideoTitle) {
    return canManageResource(item, props.canEdit, sign)
  }

  async function addTitle() {
    if (!title.value.trim()) {
      return
    }

    loading.value = true

    try {
      await createVideoTitle(props.videoId, title.value.trim())
      title.value = ''
      await load()
    } finally {
      loading.value = false
    }
  }

  async function removeTitle(id: number) {
    const ok = await confirm({
      title: '删除别名',
      message: '确定删除这个标题别名吗？',
      confirmText: '删除',
      tone: 'danger',
    })

    if (!ok) {
      return
    }

    loading.value = true

    try {
      await deleteVideoTitle(props.videoId, id)
      await load()
    } finally {
      loading.value = false
    }
  }

  onMounted(() => {
    if (props.initialCount === undefined || props.initialCount > 0) {
      void load()
    }
  })
</script>

<template>
  <div v-if="variant === 'inline'" class="flex min-w-0 items-center gap-2 text-sm text-slate-500">
    <span v-if="titles.length" class="min-w-0 truncate"> {{ visibleTitleText }}<span v-if="hiddenTitleCount"> / ...</span> </span>
    <span v-else class="text-slate-500">暂无别名</span>
    <AppButton v-if="sign.isSignedIn && canEdit !== false" size="icon" variant="ghost" title="编辑别名" aria-label="编辑别名" @click="openEditor">
      <Pencil :size="15" />
    </AppButton>
  </div>

  <SectionPanel v-else title="别名">
    <template #actions>
      <AppButton v-if="sign.isSignedIn && canEdit !== false" size="icon" variant="ghost" title="编辑别名" aria-label="编辑别名" @click="openEditor">
        <Pencil :size="15" />
      </AppButton>
    </template>

    <div v-if="titles.length" class="grid gap-2">
      <div v-for="item in titles" :key="item.id" class="rounded-md border border-slate-100 bg-slate-50 px-3 py-2">
        <div class="flex min-w-0 items-center gap-2">
          <LockButton size="sm" :relation-type="relationTypes.videoTitle" :relation-id="item.id" :locked="item.is_lock" @change="item.is_lock = $event" />
          <div class="truncate text-sm font-medium text-slate-900">{{ item.title }}</div>
        </div>
      </div>
    </div>
    <p v-else class="text-sm text-slate-500">暂无别名。</p>
  </SectionPanel>

  <AppModal :open="open" title="编辑别名" description="添加或删除可用于搜索和展示的其他标题。" @close="open = false">
    <div class="grid gap-4">
      <form class="grid gap-2 sm:grid-cols-[1fr_auto]" @submit.prevent="addTitle">
        <ClearableInput v-model="title" class="min-w-0" placeholder="新增别名" />
        <AppButton type="submit" variant="primary" :disabled="loading">
          <Plus :size="15" />
          添加
        </AppButton>
      </form>

      <div v-if="titles.length" class="grid gap-2">
        <div v-for="item in titles" :key="item.id" class="flex items-center justify-between gap-3 rounded-md border border-slate-100 bg-slate-50 px-3 py-2">
          <div class="flex min-w-0 items-center gap-2">
            <LockButton size="sm" :relation-type="relationTypes.videoTitle" :relation-id="item.id" :locked="item.is_lock" @change="item.is_lock = $event" />
            <div class="truncate text-sm font-medium text-slate-900">{{ item.title }}</div>
          </div>
          <AppButton v-if="canRemoveTitle(item)" size="sm" variant="danger" :disabled="loading" @click="removeTitle(item.id)">
            <Trash2 :size="14" />
            删除
          </AppButton>
        </div>
      </div>
      <p v-else class="text-sm text-slate-500">暂无别名。</p>
    </div>
  </AppModal>
</template>
