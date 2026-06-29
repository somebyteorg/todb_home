import countryDict from '@/dict/country.json'
import languageDict from '@/dict/language.json'

export type DictItem = {
  code: string
  name: string
  english: string
}

export const countries = countryDict as DictItem[]
export const languages = languageDict as DictItem[]

const countryMap = new Map(countries.map((item) => [item.code, item]))
const languageMap = new Map(languages.map((item) => [item.code, item]))

export function countryLabel(code: string) {
  const item = countryMap.get(code)
  return item ? `${item.name} (${item.code})` : code
}

export function languageLabel(code: string) {
  const item = languageMap.get(code)
  return item ? `${item.name} (${item.code})` : code
}

export function countryNames(codes: string[] | undefined) {
  return codes?.length ? codes.map(countryLabel).join(' / ') : '未填写'
}

export function languageNames(codes: string[] | undefined) {
  return codes?.length ? codes.map(languageLabel).join(' / ') : '未填写'
}
