const dateFormatter = new Intl.DateTimeFormat('pl-PL', { dateStyle: 'medium' })
const numberFormatter = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 3 })

export const formatDate = (date: Date) => dateFormatter.format(date)

export const formatNumber = (value: number) => numberFormatter.format(value)

/** `yyyy-mm-dd` for `<input type="date">`. */
export const toDateInputValue = (date: Date) => date.toISOString().slice(0, 10)

/** Accepts both `12.5` and the Polish `12,5`. Returns null for anything that is not a number. */
export function parseDecimal(raw: string): number | null {
  const normalized = raw.trim().replace(',', '.')
  if (normalized === '') return null
  const value = Number(normalized)
  return Number.isFinite(value) ? value : null
}
