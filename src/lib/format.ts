import { intlLocales } from '@/features/i18n/lib/locales'
import type { Locale } from '@/features/i18n/types/i18n-types'

// Formatters are expensive to create, so each language gets one of each, made once.
const dateFormatters: Record<Locale, Intl.DateTimeFormat> = {
	pl: new Intl.DateTimeFormat(intlLocales.pl, { dateStyle: 'medium' }),
	en: new Intl.DateTimeFormat(intlLocales.en, { dateStyle: 'medium' }),
}

const dateTimeFormatters: Record<Locale, Intl.DateTimeFormat> = {
	pl: new Intl.DateTimeFormat(intlLocales.pl, { dateStyle: 'medium', timeStyle: 'short' }),
	en: new Intl.DateTimeFormat(intlLocales.en, { dateStyle: 'medium', timeStyle: 'short' }),
}

const numberFormatters: Record<Locale, Intl.NumberFormat> = {
	pl: new Intl.NumberFormat(intlLocales.pl, { maximumFractionDigits: 3 }),
	en: new Intl.NumberFormat(intlLocales.en, { maximumFractionDigits: 3 }),
}

export function formatDate(date: Date, locale: Locale) {
	return dateFormatters[locale].format(date)
}

export function formatDateTime(date: Date, locale: Locale) {
	return dateTimeFormatters[locale].format(date)
}

export function formatNumber(value: number, locale: Locale) {
	return numberFormatters[locale].format(value)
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
