<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { Lock, Unlock } from '@lucide/vue'
  import { toggleLock } from '@/api'
  import AppTooltip from '@/components/AppTooltip.vue'
  import type { RelationType } from '@/config/relation'
  import { useSignStore } from '@/stores/sign'

  const props = withDefaults(
    defineProps<{
      relationType: RelationType
      relationId: string | number
      locked?: boolean
      side?: 'top' | 'right' | 'bottom' | 'left'
      disabled?: boolean
      size?: 'sm' | 'md'
    }>(),
    {
      locked: false,
      side: 'bottom',
      disabled: false,
      size: 'md',
    },
  )

  const emit = defineEmits<{
    change: [locked: boolean]
  }>()

  const sign = useSignStore()
  const busy = ref(false)
  const localLocked = ref(Boolean(props.locked))

  const canToggle = computed(() => sign.canLock && !props.disabled)
  const sizeClass = computed(() => (props.size === 'sm' ? 'h-6 w-6' : 'h-8 w-8'))
  const iconSize = computed(() => (props.size === 'sm' ? 12 : 14))
  const label = computed(() => {
    if (localLocked.value) {
      return canToggle.value ? '取消锁定' : '已锁定'
    }

    return canToggle.value ? '锁定' : '未锁定'
  })
  const stateClass = computed(() => (localLocked.value ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-slate-200 bg-white/90 text-slate-700 hover:bg-white'))

  watch(
    () => props.locked,
    (value) => {
      localLocked.value = Boolean(value)
    },
  )

  async function onToggle() {
    if (!canToggle.value || busy.value) {
      return
    }

    busy.value = true

    try {
      const result = await toggleLock(props.relationType, props.relationId)
      localLocked.value = result.is_lock
      emit('change', result.is_lock)
    } finally {
      busy.value = false
    }
  }
</script>

<template>
  <AppTooltip v-if="sign.isSignedIn" :text="label" :side="side">
    <template #trigger>
      <button
        v-if="canToggle"
        type="button"
        class="inline-flex shrink-0 items-center justify-center rounded-md border text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-1"
        :class="[sizeClass, stateClass, busy ? 'opacity-60' : '']"
        :disabled="busy"
        :aria-label="label"
        @click.stop="onToggle"
      >
        <Lock v-if="localLocked" :size="iconSize" />
        <Unlock v-else :size="iconSize" />
      </button>
      <span
        v-else
        class="inline-flex shrink-0 items-center justify-center rounded-md border text-xs font-medium"
        :class="[sizeClass, localLocked ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-slate-200 bg-white/80 text-slate-500']"
        :aria-label="label"
      >
        <Lock v-if="localLocked" :size="iconSize" />
        <Unlock v-else :size="iconSize" />
      </span>
    </template>
  </AppTooltip>
</template>
