const dateFormatter = new Intl.DateTimeFormat('pl-PL', { dateStyle: 'medium' })
const numberFormatter = new Intl.NumberFormat('pl-PL', { maximumFractionDigits: 3 })

export function formatDate(date: Date) {
	return dateFormatter.format(date)
}

export function formatNumber(value: number) {
	return numberFormatter.format(value)
}

/** `yyyy-mm-dd`, the format of `<input type="date">`. */
export function toDateInputValue(date: Date) {
	return date.toISOString().slice(0, 10)
}

/** Accepts both `12.5` and the Polish `12,5`. Returns null when the text is not a number. */
export function parseDecimal(text: string) {
	const normalized = text.trim().replace(',', '.')
	if (normalized.length === 0) return null
	const value = Number(normalized)
	if (!Number.isFinite(value)) return null
	return value
}
