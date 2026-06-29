import http from '@/utils/ky'

type SearchValue = string | number | boolean | null | undefined
type SearchParams = Record<string, SearchValue>
type FormValue = string | Blob
type FormBody = Record<string, FormValue>

export function apiPath(path: string) {
  return `/api${path.startsWith('/') ? path : `/${path}`}`
}

export function cleanSearchParams(params: SearchParams = {}) {
  const searchParams = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) {
      continue
    }

    searchParams.set(key, String(value))
  }

  return searchParams
}

function createFormData(form: FormBody) {
  const body = new FormData()

  for (const [key, value] of Object.entries(form)) {
    body.set(key, value)
  }

  return body
}

export async function getJson<T>(path: string, params?: SearchParams) {
  return http.get(apiPath(path), { searchParams: cleanSearchParams(params) }).json<T>()
}

export async function postJson<T>(path: string, json?: unknown) {
  return http.post(apiPath(path), { json }).json<T>()
}

export async function postJsonNoContent(path: string, json?: unknown) {
  await http.post(apiPath(path), { json })
}

export async function putJson<T>(path: string, params?: SearchParams, json?: unknown) {
  return http
    .put(apiPath(path), {
      searchParams: cleanSearchParams(params),
      json,
    })
    .json<T>()
}

export async function patchJson<T>(path: string, json?: unknown) {
  return http.patch(apiPath(path), { json }).json<T>()
}

export async function deleteResource(path: string, params?: SearchParams) {
  await http.delete(apiPath(path), { searchParams: cleanSearchParams(params) })
}

export async function postForm<T>(path: string, form: FormBody) {
  return http.post(apiPath(path), { body: createFormData(form) }).json<T>()
}

export async function putForm<T>(path: string, form: FormBody) {
  return http.put(apiPath(path), { body: createFormData(form) }).json<T>()
}
