import { ref } from 'vue'
import { syncTmdbVideo } from '@/api'
import type { ExternalIdItem } from '@/api/types'
import { notify } from '@/composables/notification'

export type TmdbSyncPayload = {
  type: 'movie' | 'tv'
  value: string
}

export function externalIdType(item: ExternalIdItem) {
  return item.type || item.platform || ''
}

export function tmdbSyncTypeFromExternalId(item: ExternalIdItem) {
  const type = externalIdType(item)

  if (type.includes('tmdb_id_movie')) {
    return 'movie'
  }

  if (type.includes('tmdb_id_tv')) {
    return 'tv'
  }

  return ''
}

export function parseTmdbUrl(value: string | null | undefined): TmdbSyncPayload | null {
  const normalized = String(value || '').trim()
  const match = normalized.match(/^https?:\/\/(?:www\.)?themoviedb\.org\/(movie|tv)\/(\d+)(?:[/?#-]|$)/i)

  if (!match) {
    return null
  }

  return {
    type: match[1].toLowerCase() as 'movie' | 'tv',
    value: match[2],
  }
}

export function tmdbSyncPayloadFromExternalId(item: ExternalIdItem): TmdbSyncPayload | null {
  const type = tmdbSyncTypeFromExternalId(item)

  if (!type || !item.value) {
    return null
  }

  return {
    type,
    value: item.value,
  }
}

export function useTmdbSync() {
  const syncing = ref(false)
  const error = ref('')

  async function submit(payload: TmdbSyncPayload) {
    syncing.value = true
    error.value = ''

    try {
      await syncTmdbVideo(payload)
      notify({ message: '任务添加成功，预计3分钟同步完成。', tone: 'success' })
      return true
    } catch (err) {
      error.value = err instanceof Error ? err.message : '同步任务添加失败，请稍后重试。'
      return false
    } finally {
      syncing.value = false
    }
  }

  return {
    syncing,
    error,
    submit,
  }
}
