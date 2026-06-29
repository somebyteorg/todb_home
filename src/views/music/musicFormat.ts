import type { PersonLite } from '@/api/types'
import { formatDurationSeconds } from '@/composables/format'

export function musicPeopleNames(people: PersonLite[] | null | undefined) {
  return (
    people
      ?.map((person) => person.name)
      .filter(Boolean)
      .join(' / ') || ''
  )
}

export function musicDurationText(value: number | null | undefined) {
  return value ? formatDurationSeconds(value) : ''
}
