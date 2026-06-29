export const videoTypes = [
  { value: 'movie', label: '电影' },
  { value: 'tv', label: '电视' },
]

export const videoStatuses = [
  { value: 'rumored', label: '传闻' },
  { value: 'planned', label: '已计划' },
  { value: 'progress', label: '拍摄中' },
  { value: 'returning', label: '回归剧' },
  { value: 'pilot', label: '试播集' },
  { value: 'released', label: '已上映' },
  { value: 'canceled', label: '已取消' },
]

export function videoTypeLabel(value: string | null | undefined) {
  return videoTypes.find((item) => item.value === value)?.label || value || '未知类型'
}

export function videoStatusLabel(value: string | null | undefined) {
  return videoStatuses.find((item) => item.value === value)?.label || value || '未知状态'
}
