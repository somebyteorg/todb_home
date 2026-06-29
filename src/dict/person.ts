import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'

dayjs.extend(customParseFormat)

export const genderOptions = [
  { value: 'unknow', label: '未知' },
  { value: 'male', label: '男' },
  { value: 'female', label: '女' },
  { value: 'other', label: '其他' },
]

export const personKindOptions = [
  { value: '', label: '全部人员' },
  { value: '0', label: '演员' },
  { value: '1', label: '虚拟角色' },
]

export const externalPersonTypes = [
  { value: 'tmdb', label: 'TMDB' },
  { value: 'spotify', label: 'Spotify' },
]

export const externalRelationOptions = [
  { value: '', label: '全部人员' },
  { value: '1', label: '已连到内部资料' },
  { value: '0', label: '还没关联' },
]

export function genderLabel(value: string | null | undefined) {
  if (!value || value === 'unknown' || value === 'unknow') {
    return ''
  }

  return genderOptions.find((item) => item.value === value)?.label || value
}

export function isVirtualPerson(value: boolean | number | string | null | undefined) {
  return value === true || value === 1 || value === '1'
}

export function personKindLabel(value: boolean | number | string | null | undefined) {
  if (value === null || value === undefined || value === '') {
    return ''
  }

  return isVirtualPerson(value) ? '虚拟角色' : '演员'
}

export function externalPersonTypeLabel(value: string | null | undefined) {
  if (!value) {
    return '外部平台'
  }

  return externalPersonTypes.find((item) => item.value === value)?.label || value
}

function externalIdValue(item: Record<string, unknown>, keys: string[]) {
  for (const key of keys) {
    const value = item[key]

    if (typeof value === 'string' && value.trim()) {
      return value.trim()
    }

    if (typeof value === 'number' && Number.isFinite(value)) {
      return String(value)
    }
  }

  return ''
}

export function externalPersonUrl(type: string | null | undefined, item: Record<string, unknown>) {
  if (type === 'tmdb') {
    const id = externalIdValue(item, ['tmdb_id', 'person_id_tmdb', 'relation_id'])
    return id ? `https://www.themoviedb.org/person/${id}` : ''
  }

  if (type === 'spotify') {
    const id = externalIdValue(item, ['spotify_id', 'person_id_spotify', 'spotify_artist_id', 'relation_id'])
    return id ? `https://open.spotify.com/artist/${id}` : ''
  }

  return ''
}

function parsePersonDate(value: string | null | undefined) {
  if (!value) {
    return null
  }

  const parsed = dayjs(value, 'YYYY-MM-DD', true)
  return parsed.isValid() ? parsed : null
}

export function personAgeLabel(birthday: string | null | undefined, deathday?: string | null) {
  const born = parsePersonDate(birthday)

  if (!born) {
    return ''
  }

  const end = parsePersonDate(deathday) || dayjs()
  const age = end.diff(born, 'year')
  return age >= 0 ? `${age}岁` : ''
}

export function personAgeTooltip(birthday: string | null | undefined, deathday?: string | null) {
  const born = parsePersonDate(birthday)

  if (!born) {
    return ''
  }

  const died = parsePersonDate(deathday)

  if (died) {
    return `${born.format('YYYY-MM-DD')} ~ ${died.format('YYYY-MM-DD')}`
  }

  return born.format('YYYY-MM-DD')
}
