export const pageSizeOptions = [5, 10, 20, 50, 100]
export const defaultPageSize = 10

function firstQueryValue(value: unknown) {
  return Array.isArray(value) ? value[0] : value
}

export function normalizePage(value: unknown) {
  const next = Number(firstQueryValue(value) || 1)

  if (!Number.isFinite(next) || next < 1) {
    return 1
  }

  return Math.floor(next)
}

export function normalizePageSize(value: unknown, fallback = defaultPageSize) {
  const next = Number(firstQueryValue(value) || fallback)

  if (!Number.isFinite(next) || !pageSizeOptions.includes(next)) {
    return fallback
  }

  return next
}
