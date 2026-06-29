import type { PersonLite } from '@/api/types'
import dayjs from 'dayjs'

export function compactText(value: unknown, fallback = '未填写') {
  if (value === undefined || value === null || value === '') {
    return fallback
  }

  if (Array.isArray(value)) {
    return value.length ? value.join(' / ') : fallback
  }

  return String(value)
}

export function yearOf(date: string | null | undefined) {
  if (!date) {
    return ''
  }

  return date.slice(0, 4)
}

export function formatDate(date: string | null | undefined) {
  return date || '未知日期'
}

export function formatDateTime(date: string | null | undefined) {
  if (!date) {
    return '未知时间'
  }

  const value = dayjs(date)
  return value.isValid() ? value.format('YYYY-MM-DD HH:mm') : date
}

export function formatRuntime(value: number | null | undefined) {
  if (!value) {
    return '未知时长'
  }

  return `${value} 分钟`
}

export function formatDurationSeconds(value: number | null | undefined) {
  if (!value) {
    return '未知时长'
  }

  const minutes = Math.floor(value / 60)
  const seconds = value % 60
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export function formatVote(value: number | null | undefined) {
  if (value === undefined || value === null) {
    return '暂无评分'
  }

  return value.toFixed(1)
}

export function joinPeople(people: PersonLite[] | undefined) {
  if (!people || people.length === 0) {
    return '未关联人员'
  }

  return people.map((person) => person.name).join(' / ')
}

export function asCsv(values: Array<string | number> | null | undefined) {
  return values?.join(', ') || ''
}

export function parseCsv(value: string) {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
}

export function parseNumberCsv(value: string) {
  return parseCsv(value)
    .map((item) => Number(item))
    .filter((item) => Number.isFinite(item))
}

export function firstKnownPersonId(people: PersonLite[] | undefined) {
  if (!people) {
    return []
  }

  return people.map((person) => person.person_id ?? person.id).filter((id): id is number => typeof id === 'number')
}
