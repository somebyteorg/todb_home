import type { AlbumSong, SongListItem } from '@/api/types'

export type AlbumSongRow = {
  disc_number: number
  track_number: number
  sort: number
  song: SongListItem
}

export type AlbumSongGroup = {
  discNumber: number
  rows: AlbumSongRow[]
}

export function normalizePositiveNumber(value: number | null | undefined, fallback: number) {
  const numberValue = Number(value)
  return Number.isFinite(numberValue) && numberValue > 0 ? numberValue : fallback
}

export function albumSongToRow(item: AlbumSong): AlbumSongRow {
  return {
    disc_number: item.disc_number,
    track_number: item.track_number,
    sort: item.sort,
    song: item.song,
  }
}

export function compareAlbumSongRows(a: AlbumSongRow, b: AlbumSongRow) {
  return (
    normalizePositiveNumber(a.disc_number, 1) - normalizePositiveNumber(b.disc_number, 1) ||
    normalizePositiveNumber(a.track_number, 1) - normalizePositiveNumber(b.track_number, 1) ||
    normalizePositiveNumber(a.sort, 1) - normalizePositiveNumber(b.sort, 1)
  )
}

export function groupAlbumSongRows(rows: AlbumSongRow[]): AlbumSongGroup[] {
  const groups = new Map<number, AlbumSongRow[]>()

  for (const row of [...rows].sort(compareAlbumSongRows)) {
    const discNumber = normalizePositiveNumber(row.disc_number, 1)
    groups.set(discNumber, [...(groups.get(discNumber) || []), row])
  }

  return [...groups.entries()].map(([discNumber, rows]) => ({ discNumber, rows }))
}

export function maxAlbumSongRowNumber(rows: AlbumSongRow[], key: 'track_number' | 'sort') {
  return rows.reduce((max, item) => Math.max(max, normalizePositiveNumber(item[key], 0)), 0)
}
