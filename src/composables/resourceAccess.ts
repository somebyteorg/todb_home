import type { ComputedRef } from 'vue'

export type LockableResource = {
  is_lock?: boolean | null
  is_can_edit?: boolean | null
}

export type AccessSignState = {
  isSignedIn: boolean
  canLock: boolean
}

export function canManageResource(resource: LockableResource | null | undefined, canEdit: boolean | ComputedRef<boolean | undefined> | undefined, sign: AccessSignState) {
  const baseCanEdit = typeof canEdit === 'object' && canEdit !== null && 'value' in canEdit ? canEdit.value : canEdit
  const resourceCanEdit = resource?.is_can_edit !== false

  return Boolean(sign.isSignedIn && baseCanEdit !== false && resourceCanEdit && (!resource?.is_lock || sign.canLock))
}

export function canManageContainer(canEdit: boolean | ComputedRef<boolean | undefined> | undefined, locked: boolean | null | undefined, sign: AccessSignState) {
  const baseCanEdit = typeof canEdit === 'object' && canEdit !== null && 'value' in canEdit ? canEdit.value : canEdit

  return Boolean(sign.isSignedIn && baseCanEdit !== false && (!locked || sign.canLock))
}
