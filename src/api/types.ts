export type PageResult<T> = {
  page: number
  page_size: number
  total: number
  items: T[]
}

export type PersonLite = {
  person_id?: number | null
  person_id_spotify?: number | null
  id?: number | null
  name: string
  original_name?: string | null
  gender?: string | null
  is_virtual?: boolean | number | null
  is_adult?: boolean | null
}

export type ExternalId = {
  type: string
  value: string
}

export type ExternalIdItem = {
  external_id: number
  platform?: string
  type?: string
  value: string
  is_lock: boolean
}

export type VideoListItem = {
  video_id: number
  video_type: string
  video_title: string
  video_tagline?: string | null
  video_description: string | null
  origin_title: string | null
  origin_countrys: string[]
  original_languages: string[]
  vote_average: number | null
  vote_count: number | null
  date_air: string
  is_adult: boolean
  image_poster: string | null
}

export type VideoDetail = VideoListItem & {
  video_description: string
  tagline: string
  runtime: number | null
  status: string
  image_backdrop: string | null
  image_logo: string | null
  titles_count: number
  parts_count: number
  genre_ids: number[]
  external_ids: ExternalId[]
  is_lock: boolean
  is_can_edit: boolean
}

export type VideoTitle = {
  id: number
  title: string
  is_lock: boolean
  is_can_edit: boolean
}

export type VideoSeason = {
  season_id: number
  season_number: number
  season_title: string
  season_description: string
  origin_title: string | null
  date_air: string
  vote_average: number | null
  vote_count: number | null
  image_poster: string | null
  episode_count: number
  is_lock: boolean
}

export type VideoSeasonDetail = VideoSeason & {
  video_id: number
  is_can_edit: boolean
}

export type VideoEpisode = {
  episode_id: number
  episode_number: number
  episode_title: string
  episode_description: string
  origin_title: string | null
  runtime: number | null
  date_air: string
  vote_average: number | null
  vote_count: number | null
  image_poster: string | null
  parts_count: number
  is_lock: boolean
}

export type VideoEpisodeDetail = VideoEpisode & {
  video_id: number
  season_id: number
  episode_count: number
  is_can_edit: boolean
}

export type VideoPart = {
  part_id: number
  part_number: number
  part_title: string
  part_description: string
  runtime: number | null
  date_air: string
  vote_average: number | null
  vote_count: number | null
  image_poster: string | null
  type: string
  value: number
  is_lock: boolean
  is_can_edit: boolean
}

export type GenreDictItem = {
  id: number
  name: string
}

export type GenreSelection = {
  is_can_edit: boolean
  genre_ids: number[]
}

export type AlbumListItem = {
  album_id: number
  upc: string | null
  name: string
  description?: string | null
  tagline: string | null
  release_date: string | null
  release_company: string | null
  type: string
  is_adult?: boolean | null
  updated_at: string
  image_poster: string | null
  person_artists: PersonLite[]
  count_song: number
  is_lock?: boolean | null
  is_can_edit?: boolean | null
}

export type AlbumDetail = AlbumListItem & {
  description: string | null
}

export type SongListItem = {
  song_id: number
  isrc: string | null
  name: string
  description?: string | null
  tagline: string | null
  release_date: string | null
  duration: number | null
  is_adult: boolean | null
  is_lock?: boolean
  is_can_edit?: boolean | null
  updated_at: string
  image_poster: string | null
  albums: Array<{ id: number; name: string }>
  person_artists: PersonLite[]
}

export type SongDetail = SongListItem & {
  isrc: string
  description: string | null
  tagline: string
  release_date: string
  duration: number
  is_adult: boolean
  is_lock: boolean
  is_can_edit?: boolean | null
}

export type AlbumSong = {
  disc_number: number
  track_number: number
  sort: number
  song: SongListItem
}

export type PersonListItem = {
  person_id: number
  name: string
  original_name: string | null
  tagline: string | null
  biography: string | null
  birthday: string | null
  deathday: string | null
  gender: string | null
  birthplace: string | null
  is_virtual: boolean | number | null
  is_adult: boolean
  image_profile: string | null
  image_backdrop: string | null
}

export type PersonDetail = PersonListItem & {
  also_known_as: string[] | null
  tagline: string | null
  biography: string | null
  homepage?: string | null
  is_lock?: boolean | null
  is_can_edit?: boolean | null
}

export type PersonRelation = {
  type: string
  relations: number[]
}

export type ExternalPersonItem = {
  relation_id: number | string
  person_id: number | null
  name: string
  original_name: string | null
  tagline: string | null
  biography: string | null
  birthday: string | null
  deathday: string | null
  gender: string | null
  birthplace: string | null
  is_virtual?: boolean | number | null
  is_adult?: boolean | null
  image_profile?: string | null
  image_backdrop?: string | null
  tmdb_id?: number | string | null
  spotify_id?: number | string | null
  [key: string]: unknown
}

export type UserInfo = {
  oauth_id: string
  nickname: string | null
  avatar: string | null
  roles: string[]
  show_adult: boolean
  account_url: string
}

export type ImageItem = {
  image_id: number
  image_path: string
  type: string
  language: string | null
  width: number | null
  height: number | null
  is_default: boolean
  is_adult: boolean
  is_lock: boolean
  is_can_delete: boolean
  user: { nickname: string; avatar: string | null } | null
}
