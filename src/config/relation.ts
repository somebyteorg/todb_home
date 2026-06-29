export const relationTypes = {
  person: 'person',
  personExtTmdb: 'person_ext_tmdb',
  image: 'image',
  external: 'external',
  videoList: 'video_list',
  videoTitle: 'video_title',
  videoPerson: 'video_person',
  videoSeason: 'video_season',
  videoEpisode: 'video_episode',
  videoPart: 'video_part',
  musicAlbum: 'music_album',
  musicSong: 'music_song',
  musicTag: 'music_tag',
  musicPerson: 'music_person',
} as const

export type RelationType = (typeof relationTypes)[keyof typeof relationTypes]
