export const albumTypes = [
  { value: 'album', label: '专辑' },
  { value: 'ep', label: 'EP' },
  { value: 'single', label: '单曲' },
  { value: 'ost', label: 'OST' },
  { value: 'unknow', label: '未知' },
]

export function albumTypeLabel(value: string | null | undefined) {
  if (!value) {
    return ''
  }

  return albumTypes.find((item) => item.value === value)?.label || value
}
