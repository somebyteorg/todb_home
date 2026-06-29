export const imageConfig = {
  baseUrl: 'https://image.theotherdb.org',
  sizes: {
    thumb: 'w185',
    poster: 'w500',
    profile: 'w500',
    backdrop: 'w1280',
    logo: 'w500',
    original: 'original',
  },
} as const

export type ImageSize = keyof typeof imageConfig.sizes

export function imageUrl(path: string | null | undefined, size: ImageSize = 'poster') {
  if (!path) {
    return ''
  }

  if (/^https?:\/\//i.test(path) || path.startsWith('data:')) {
    return path
  }

  const cleanPath = path.replace(/^\/+/, '')
  return `${imageConfig.baseUrl}/${imageConfig.sizes[size]}/${cleanPath}`
}
