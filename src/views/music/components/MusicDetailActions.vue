<script setup lang="ts">
  import { Images } from '@lucide/vue'
  import type { RelationType } from '@/config/relation'
  import AppButton from '@/components/AppButton.vue'
  import AppTooltip from '@/components/AppTooltip.vue'
  import ExternalIdPanel from '@/components/ExternalIdPanel.vue'
  import LockButton from '@/components/LockButton.vue'
  import PermissionBar from '@/components/PermissionBar.vue'

  defineProps<{
    relationType: RelationType
    relationId: string | number
    canEdit: boolean
    locked: boolean
  }>()

  const emit = defineEmits<{
    openImages: []
    changeLock: [locked: boolean]
  }>()
</script>

<template>
  <AppTooltip text="更多图片" side="bottom">
    <template #trigger>
      <AppButton size="icon" class="shadow-sm" aria-label="更多图片" @click="emit('openImages')">
        <Images :size="16" />
      </AppButton>
    </template>
  </AppTooltip>
  <ExternalIdPanel :relation-type="relationType" :relation-id="relationId" :can-edit="canEdit" />
  <PermissionBar compact :relation-type="relationType" :relation-id="relationId" :can-edit="canEdit" hide-lock />
  <LockButton :relation-type="relationType" :relation-id="relationId" :locked="locked" @change="emit('changeLock', $event)" />
</template>
