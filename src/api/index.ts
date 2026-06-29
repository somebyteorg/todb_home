import { deleteResource, getJson, patchJson, postForm, postJson, postJsonNoContent, putForm, putJson } from '@/api/client'
import type { RelationType } from '@/config/relation'
import type {
  AlbumDetail,
  AlbumListItem,
  AlbumSong,
  ExternalIdItem,
  ExternalPersonItem,
  GenreDictItem,
  GenreSelection,
  ImageItem,
  PageResult,
  PersonDetail,
  PersonListItem,
  PersonRelation,
  SongDetail,
  SongListItem,
  UserInfo,
  VideoDetail,
  VideoEpisode,
  VideoEpisodeDetail,
  VideoListItem,
  VideoPart,
  VideoSeason,
  VideoSeasonDetail,
  VideoTitle,
} from '@/api/types'

export type VideoListQuery = {
  video_type?: string
  title?: string
  year?: string
  status?: string
  sort_by?: string
  sort_order?: string
  page?: number
  page_size?: number
}

export type AlbumListQuery = {
  upc?: string
  name?: string
  person_id_artist?: string | number
  person_id_spotify_artist?: string
  page?: number
  page_size?: number
}

export type SongListQuery = {
  isrc?: string
  name?: string
  person_id_artist?: string | number
  person_id_spotify_artist?: string
  page?: number
  page_size?: number
}

export type PersonListQuery = {
  name?: string
  is_virtual?: string
  page?: number
  page_size?: number
}

export type ExternalPersonListQuery = {
  type: string
  person_id?: string | number
  relation_name?: string
  relation_id?: string | number
  is_relation?: string
  page?: number
  page_size?: number
}

export type VideoPayload = {
  video_id?: number | null
  video_type: string
  video_title: string
  video_description: string
  origin_title: string | null
  origin_countrys: string[]
  original_languages: string[]
  tagline: string
  runtime: number | null
  status: string
  date_air: string
  is_adult: boolean
  image_poster: string | null
  image_backdrop: string | null
  image_logo: string | null
}

export type AlbumPayload = {
  album_id?: number | null
  upc: string | null
  name: string
  description: string | null
  tagline: string
  release_date: string
  release_company: string | null
  type: string
  is_adult: boolean
  image_poster: string | null
  person_id_artists: number[]
}

export type SongPayload = {
  song_id?: number | null
  isrc: string
  name: string
  description: string | null
  tagline: string
  release_date: string
  duration: number
  is_adult: boolean
  image_poster: string | null
  person_id_artists: number[]
}

export type PersonPayload = {
  person_id?: number | null
  name: string
  original_name: string | null
  also_known_as: string[]
  tagline: string | null
  biography: string | null
  birthday: string
  deathday: string | null
  gender: string
  homepage: string | null
  birthplace: string
  is_virtual: boolean
  is_adult: boolean
  image_profile: string | null
  image_backdrop: string | null
}

export type VideoSeasonPayload = {
  season_number: number
  season_title: string
  season_description: string
  origin_title: string | null
  date_air: string
  image_poster: string | null
}

export type VideoEpisodePayload = {
  episode_number: number
  episode_title: string
  episode_description: string
  origin_title: string | null
  date_air: string
  runtime: number | null
  image_poster: string | null
}

export type VideoPartPayload = {
  type: string
  value: number
  part_number: number
  part_title: string
  part_description: string
  origin_title: string | null
  date_air: string
  runtime: number | null
  image_poster: string | null
}

export type ExternalIdPayload = {
  relation_type: RelationType
  relation_id: string | number
  platform: string
  value: string
}

export function getUserInfo() {
  return getJson<UserInfo>('/user/info')
}

export function checkSign() {
  return getJson<{ is_sign: boolean }>('/sign/check')
}

export function updateAdultVisibility() {
  return putJson<{ show_adult: boolean }>('/user/adult')
}

export function upgradeUserRole() {
  return postJson<{ roles: string[] }>('/user/upgrade')
}

export function rotateApiKey() {
  return patchJson<{ api_key: string }>('/user/key')
}

export function getVideos(query: VideoListQuery = {}) {
  return getJson<PageResult<VideoListItem>>('/video/list', {
    video_type: query.video_type || '',
    title: query.title || '',
    year: query.year || '',
    status: query.status || '',
    sort_by: query.sort_by || 'updated_at',
    sort_order: query.sort_order || 'desc',
    page: query.page || 1,
    page_size: query.page_size || 20,
  })
}

export function getVideo(id: string | number) {
  return getJson<VideoDetail>(`/video/${id}`)
}

export function saveVideo(payload: VideoPayload) {
  return postJson<{ video_id: number }>('/video/updateOrCreate', payload)
}

export function deleteVideo(id: string | number) {
  return deleteResource(`/video/${id}`)
}

export function getVideoTitles(videoId: string | number) {
  return getJson<VideoTitle[]>(`/video/${videoId}/title`)
}

export function createVideoTitle(videoId: string | number, title: string) {
  return postForm<{ id: number; title: string }>(`/video/${videoId}/title`, { title })
}

export function deleteVideoTitle(videoId: string | number, id: string | number) {
  return deleteResource(`/video/${videoId}/title`, { id })
}

let videoDictCache: Promise<{ genre: GenreDictItem[] }> | null = null
const videoListRequests = new Map<string, Promise<unknown>>()

function dedupeVideoListRequest<T>(key: string, request: () => Promise<T>) {
  const current = videoListRequests.get(key) as Promise<T> | undefined

  if (current) {
    return current
  }

  const next = request().finally(() => {
    if (videoListRequests.get(key) === next) {
      videoListRequests.delete(key)
    }
  })

  videoListRequests.set(key, next)
  return next
}

export function getVideoDict() {
  if (!videoDictCache) {
    videoDictCache = getJson<{ genre: GenreDictItem[] }>('/dict/video')
  }

  return videoDictCache
}

export async function getGenreDict() {
  const dict = await getVideoDict()
  return dict.genre
}

export function getVideoGenre(videoId: string | number) {
  return getJson<GenreSelection>(`/video/${videoId}/genre`)
}

export function saveVideoGenre(videoId: string | number, genre_ids: number[]) {
  return postJson<{ genre_ids: number[] }>(`/video/${videoId}/genre`, { genre_ids })
}

export function getVideoSeasons(videoId: string | number) {
  return dedupeVideoListRequest(`video:${videoId}:seasons`, () => getJson<VideoSeason[]>(`/video/${videoId}/season/all`))
}

export function getVideoSeason(videoId: string | number, seasonNumber: string | number) {
  return getJson<VideoSeasonDetail>(`/video/${videoId}/season/${seasonNumber}`)
}

export function saveVideoSeason(videoId: string | number, payload: VideoSeasonPayload) {
  return postJson<{ seasion_id: number }>(`/video/${videoId}/season/updateOrCreate`, payload)
}

export function deleteVideoSeason(videoId: string | number, seasonNumber: string | number) {
  return deleteResource(`/video/${videoId}/season/${seasonNumber}`)
}

export function getVideoEpisodes(videoId: string | number, seasonNumber: string | number) {
  return dedupeVideoListRequest(`video:${videoId}:season:${seasonNumber}:episodes`, () => getJson<VideoEpisode[]>(`/video/${videoId}/season/${seasonNumber}/episode/all`))
}

export function getVideoEpisode(videoId: string | number, seasonNumber: string | number, episodeNumber: string | number) {
  return getJson<VideoEpisodeDetail>(`/video/${videoId}/season/${seasonNumber}/episode/${episodeNumber}`)
}

export function saveVideoEpisode(videoId: string | number, seasonNumber: string | number, payload: VideoEpisodePayload) {
  return postJson<{ episode_id: number }>(`/video/${videoId}/season/${seasonNumber}/episode/updateOrCreate`, payload)
}

export function deleteVideoEpisode(videoId: string | number, seasonNumber: string | number, episodeNumber: string | number) {
  return deleteResource(`/video/${videoId}/season/${seasonNumber}/episode/${episodeNumber}`)
}

export function createVideoEpisodes(
  videoId: string | number,
  seasonNumber: string | number,
  epsodes: Array<{ episode_number: number; episode_title: string; date_air: string; runtime: number | null }>,
) {
  return postJson<Array<{ episode_id: number; episode_number: number }>>(`/video/${videoId}/season/${seasonNumber}/episode/createAll`, { epsodes })
}

export function getVideoParts(videoId: string | number, videoEpisodeId = '') {
  return dedupeVideoListRequest(`video:${videoId}:episode:${videoEpisodeId}:parts`, () => getJson<VideoPart[]>(`/video/${videoId}/part`, { video_episode_id: videoEpisodeId }))
}

export function saveVideoPart(videoId: string | number, payload: VideoPartPayload) {
  return postJson<{ part_id: number }>(`/video/${videoId}/part`, payload)
}

export function deleteVideoPart(videoId: string | number, id: string | number) {
  return deleteResource(`/video/${videoId}/part`, { id })
}

export function getAlbums(query: AlbumListQuery = {}) {
  return getJson<PageResult<AlbumListItem>>('/music/album/list', {
    upc: query.upc || '',
    name: query.name || '',
    person_id_artist: query.person_id_artist || '',
    person_id_spotify_artist: query.person_id_spotify_artist || '',
    page: query.page || 1,
    page_size: query.page_size || 20,
  })
}

export function getAlbum(id: string | number) {
  return getJson<AlbumDetail>(`/music/album/${id}`)
}

export function saveAlbum(payload: AlbumPayload) {
  return postJson<{ album_id: number }>('/music/album/updateOrCreate', payload)
}

export function deleteAlbum(id: string | number) {
  return deleteResource(`/music/album/${id}`)
}

export function getAlbumSongs(id: string | number) {
  return getJson<PageResult<AlbumSong>>(`/music/album/${id}/song`)
}

export function getAlbumSongsPage(id: string | number, page = 1, page_size = 20) {
  return getJson<PageResult<AlbumSong>>(`/music/album/${id}/song`, { page, page_size })
}

export function saveAlbumSongs(id: string | number, songs: Array<{ song_id: number; disc_number: number; track_number: number; sort: number }>) {
  return postJson<{ count: number }>(`/music/album/${id}/song`, { songs })
}

export function getSongs(query: SongListQuery = {}) {
  return getJson<PageResult<SongListItem>>('/music/song/list', {
    isrc: query.isrc || '',
    name: query.name || '',
    person_id_artist: query.person_id_artist || '',
    person_id_spotify_artist: query.person_id_spotify_artist || '',
    page: query.page || 1,
    page_size: query.page_size || 20,
  })
}

export function getSong(id: string | number) {
  return getJson<SongDetail>(`/music/song/${id}`)
}

export function saveSong(payload: SongPayload) {
  return postJson<{ song_id: number }>('/music/song/updateOrCreate', payload)
}

export function deleteSong(id: string | number) {
  return deleteResource(`/music/song/${id}`)
}

export function getPeople(query: PersonListQuery = {}) {
  return getJson<PageResult<PersonListItem>>('/person/list', {
    name: query.name || '',
    is_virtual: query.is_virtual || '',
    page: query.page || 1,
    page_size: query.page_size || 20,
  })
}

export function queryPeople(query: PersonListQuery = {}) {
  return getJson<PageResult<PersonListItem>>('/person/query', {
    name: query.name || '',
    is_virtual: query.is_virtual || '',
    page: query.page || 1,
    page_size: query.page_size || 20,
  })
}

export function getPerson(id: string | number) {
  return getJson<PersonDetail>(`/person/${id}/info`)
}

export function savePerson(payload: PersonPayload) {
  return postJson<{ person_id: number }>('/person/updateOrCreate', payload)
}

export function deletePerson(id: string | number) {
  return deleteResource(`/person/${id}/delete`)
}

export function getPersonRelations(id: string | number) {
  return getJson<PersonRelation[]>(`/person/${id}/relation`)
}

export function getExternalPeople(query: ExternalPersonListQuery) {
  return getJson<PageResult<ExternalPersonItem>>('/person/ext/list', {
    type: query.type,
    person_id: query.person_id || '',
    relation_name: query.relation_name || '',
    relation_id: query.relation_id || '',
    is_relation: query.is_relation || '',
    page: query.page || 1,
    page_size: query.page_size || 20,
  })
}

export function setExternalPersonRelation(payload: { type: string; relation_id: string | number; person_id: string | number | null }) {
  return putJson<{ is_relation: boolean }>('/person/ext/relation', {
    type: payload.type,
    relation_id: payload.relation_id,
    person_id: payload.person_id || '',
  })
}

export function getImages(params: { type: string; relation_type: RelationType; relation_id: string | number; page?: number; page_size?: number }) {
  return getJson<PageResult<ImageItem>>('/image', {
    type: params.type,
    relation_type: params.relation_type,
    relation_id: params.relation_id,
    page: params.page || 1,
    page_size: params.page_size || 20,
  })
}

export function uploadImage(file: File) {
  return putForm<{ image_id: number; image_path: string }>('/image', { file })
}

export function saveImage(params: {
  type: 'backdrop' | 'logo' | 'poster' | 'profile'
  relation_type: RelationType
  relation_id: string | number
  language?: string
  is_adult?: boolean
  image_path: string
}) {
  return postForm<{ count?: number }>('/image', {
    type: params.type,
    relation_type: params.relation_type,
    relation_id: String(params.relation_id),
    language: params.language || '',
    is_adult: params.is_adult ? '1' : '0',
    image_path: params.image_path,
  })
}

export function deleteImage(image_id: string | number) {
  return deleteResource('/image', { image_id })
}

export function setImageDefault(image_id: string | number) {
  return putJson('/image/setDefault', { image_id })
}

export function getExternalIds(relation_type: RelationType, relation_id: string | number) {
  return getJson<ExternalIdItem[]>('/external/list', { relation_type, relation_id })
}

export function saveExternalId(payload: ExternalIdPayload) {
  return postJson<{ external_id?: number }>('/external/updateOrCreate', payload)
}

export function deleteExternalId(external_id: string | number) {
  return deleteResource('/external/delete', { external_id })
}

export function syncTmdbVideo(payload: { type: 'movie' | 'tv'; value: string | number }) {
  return postJsonNoContent('/video/sync/tmdb', payload)
}

export function toggleLock(relation_type: RelationType, relation_id: string | number) {
  return putJson<{ is_lock: boolean }>('/common/lock', { relation_type, relation_id })
}
