import type { PersonLite } from '@/api/types'

export function nullableText(value: string | null | undefined) {
  const normalized = String(value || '').trim()
  return normalized || null
}

export function optionalText(value: string | null | undefined) {
  return nullableText(value) || ''
}

export function errorMessage(err: unknown, fallback: string) {
  return err instanceof Error ? err.message : fallback
}

export function artistIdsFromPeople(people: PersonLite[] | undefined) {
  if (!people) {
    return []
  }

  return people.map((person) => person.person_id).filter((id): id is number => typeof id === 'number')
}

export function requireArtistIds(ids: number[]) {
  return ids.filter((id) => typeof id === 'number' && Number.isFinite(id))
}

export function normalizeDurationSeconds(value: number | null | undefined) {
  return Math.min(60000, Math.max(0, Number(value) || 0))
}
