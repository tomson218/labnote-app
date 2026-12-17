import { languageTags } from '@/features/language/lib/languages'
import type { Language } from '@/features/language/types/language-types'

// Formatters are expensive to create, so each language gets one of each, made once.
const dateFormatters: Record<Language, Intl.DateTimeFormat> = {
	pl: new Intl.DateTimeFormat(languageTags.pl, { dateStyle: 'medium' }),
	en: new Intl.DateTimeFormat(languageTags.en, { dateStyle: 'medium' }),
}

const dateTimeFormatters: Record<Language, Intl.DateTimeFormat> = {
	pl: new Intl.DateTimeFormat(languageTags.pl, { dateStyle: 'medium', timeStyle: 'short' }),
	en: new Intl.DateTimeFormat(languageTags.en, { dateStyle: 'medium', timeStyle: 'short' }),
}

const numberFormatters: Record<Language, Intl.NumberFormat> = {
	pl: new Intl.NumberFormat(languageTags.pl, { maximumFractionDigits: 3 }),
	en: new Intl.NumberFormat(languageTags.en, { maximumFractionDigits: 3 }),
}

const KILOBYTE = 1024
const MEGABYTE = 1024 * KILOBYTE

function sizeFormatter(language: Language, unit: 'kilobyte' | 'megabyte') {
	return new Intl.NumberFormat(languageTags[language], { style: 'unit', unit, maximumFractionDigits: 1 })
}

const fileSizeFormatters: Record<Language, Record<'kilobyte' | 'megabyte', Intl.NumberFormat>> = {
	pl: { kilobyte: sizeFormatter('pl', 'kilobyte'), megabyte: sizeFormatter('pl', 'megabyte') },
	en: { kilobyte: sizeFormatter('en', 'kilobyte'), megabyte: sizeFormatter('en', 'megabyte') },
}

/** `850 kB`, `2.4 MB`: sizes under 1 MB in kilobytes, larger ones in megabytes. */
export function formatFileSize(bytes: number, language: Language) {
	if (bytes < MEGABYTE) return fileSizeFormatters[language].kilobyte.format(Math.max(bytes / KILOBYTE, 0.1))
	return fileSizeFormatters[language].megabyte.format(bytes / MEGABYTE)
}

export function formatDate(date: Date, language: Language) {
	return dateFormatters[language].format(date)
}

export function formatDateTime(date: Date, language: Language) {
	return dateTimeFormatters[language].format(date)
}

export function formatNumber(value: number, language: Language) {
	return numberFormatters[language].format(value)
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

/**
 * What a number field may hold while the user types: digits and one decimal separator (`.` or `,`).
 * Letters and other characters are dropped, so `12a,5x` becomes `12,5`.
 */
export function keepDecimalText(text: string) {
	const digitsAndSeparators = text.replace(/[^\d.,]/g, '')
	const separatorIndex = digitsAndSeparators.search(/[.,]/)
	if (separatorIndex === -1) return digitsAndSeparators
	const wholePart = digitsAndSeparators.slice(0, separatorIndex + 1)
	const fractionPart = digitsAndSeparators.slice(separatorIndex + 1).replace(/[.,]/g, '')
	return wholePart + fractionPart
}
