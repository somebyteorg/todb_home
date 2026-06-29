<script setup lang="ts">
  import { Lock, Shield, Unlock } from '@lucide/vue'
  import { computed, ref } from 'vue'
  import { toggleLock } from '@/api'
  import AppButton from '@/components/AppButton.vue'
  import AppTooltip from '@/components/AppTooltip.vue'
  import StatusPill from '@/components/StatusPill.vue'
  import type { RelationType } from '@/config/relation'
  import { useSignStore } from '@/stores/sign'

  const props = defineProps<{
    relationType: RelationType
    relationId: string | number
    canEdit?: boolean
    locked?: boolean
    compact?: boolean
    hideLock?: boolean
  }>()

  const sign = useSignStore()
  const busy = ref(false)
  const localLocked = ref(Boolean(props.locked))

  const message = computed(() => {
    if (!sign.isSignedIn) {
      return '登录后可以创建、编辑和管理关联数据。'
    }

    if (props.canEdit === false) {
      return '当前账号没有编辑这条数据的权限。'
    }

    return '你可以修改这条资料，也可以继续完善相关内容。'
  })

  async function onToggleLock() {
    if (!sign.canLock || busy.value) {
      return
    }

    busy.value = true

    try {
      const result = await toggleLock(props.relationType, props.relationId)
      localLocked.value = result.is_lock
    } finally {
      busy.value = false
    }
  }
</script>

<template>
  <div v-if="compact" class="flex flex-wrap items-center gap-2">
    <AppTooltip :text="canEdit === false ? '只读' : '可编辑'" side="bottom">
      <template #trigger>
        <span
          class="inline-flex h-8 w-8 items-center justify-center rounded-md border text-xs font-medium"
          :class="canEdit === false ? 'border-amber-200 bg-amber-50 text-amber-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'"
        >
          <Shield :size="14" />
        </span>
      </template>
    </AppTooltip>
    <button
      v-if="sign.canLock && !hideLock"
      type="button"
      class="inline-flex h-8 w-8 items-center justify-center rounded-md border text-xs font-medium transition"
      :class="localLocked ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-slate-200 bg-white/80 text-slate-700 hover:bg-white'"
      :disabled="busy"
      :title="localLocked ? '已锁定' : '未锁定'"
      @click="onToggleLock"
    >
      <Lock v-if="localLocked" :size="14" />
      <Unlock v-else :size="14" />
    </button>
    <span
      v-else-if="!hideLock"
      class="inline-flex h-8 w-8 items-center justify-center rounded-md border text-xs font-medium"
      :class="localLocked ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-slate-200 bg-white/80 text-slate-700'"
      :title="localLocked ? '已锁定' : '未锁定'"
    >
      <Lock v-if="localLocked" :size="14" />
      <Unlock v-else :size="14" />
    </span>
  </div>

  <div v-else class="app-surface flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between">
    <div class="flex min-w-0 items-start gap-3">
      <Shield class="mt-0.5 shrink-0 text-sky-600" :size="18" />
      <div class="min-w-0">
        <div class="flex flex-wrap items-center gap-2">
          <StatusPill :tone="canEdit === false ? 'amber' : 'emerald'">
            {{ canEdit === false ? '只读' : '可编辑' }}
          </StatusPill>
          <StatusPill v-if="!hideLock" :tone="localLocked ? 'rose' : 'slate'">
            {{ localLocked ? '已锁定' : '未锁定' }}
          </StatusPill>
          <StatusPill v-if="sign.canLock && !hideLock" tone="sky">可管理锁定</StatusPill>
        </div>
        <p class="mt-2 text-sm text-slate-600 dark:text-slate-300">{{ message }}</p>
      </div>
    </div>
    <AppButton v-if="sign.canLock && !hideLock" size="sm" :disabled="busy" @click="onToggleLock">
      <Unlock v-if="localLocked" :size="15" />
      <Lock v-else :size="15" />
      {{ localLocked ? '取消锁定' : '锁定' }}
    </AppButton>
  </div>
</template>
