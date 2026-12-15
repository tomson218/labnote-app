import { describe, expect, it } from 'vitest'
import { translateError } from '@/features/language/lib/translate-error'
import { chooseLanguage } from '@/features/language/lib/languages'
import { en } from '@/features/language/translations/en'
import { pl } from '@/features/language/translations/pl'
import { formatDate, formatNumber } from '@/shared/lib/format'

describe('chooseLanguage', () => {
	it('prefers the language saved in the cookie', () => {
		expect(chooseLanguage({ cookie: 'en', acceptLanguage: 'pl-PL,pl;q=0.9' })).toBe('en')
	})

	it('falls back to the browser language', () => {
		expect(chooseLanguage({ cookie: undefined, acceptLanguage: 'pl-PL,pl;q=0.9' })).toBe('pl')
	})

	it('ignores an unknown cookie value and defaults to English', () => {
		expect(chooseLanguage({ cookie: 'de', acceptLanguage: 'de-DE' })).toBe('en')
		expect(chooseLanguage({ cookie: undefined, acceptLanguage: undefined })).toBe('en')
	})
})

describe('translateError', () => {
	it('translates a known error code', () => {
		expect(translateError(pl, 'resultsRequired')).toBe(pl.errors.resultsRequired)
		expect(translateError(en, 'resultsRequired')).toBe(en.errors.resultsRequired)
	})

	it('shows a generic message for an unknown code', () => {
		expect(translateError(en, 'somethingNew')).toBe(en.errors.unexpected)
	})
})

describe('format', () => {
	it('uses the decimal separator of each language', () => {
		expect(formatNumber(11.25, 'pl')).toBe('11,25')
		expect(formatNumber(11.25, 'en')).toBe('11.25')
	})

	it('writes month names in each language', () => {
		const date = new Date('2026-03-15T12:00:00Z')
		expect(formatDate(date, 'pl')).toContain('mar')
		expect(formatDate(date, 'en')).toContain('Mar')
	})
})

describe('Polish plurals', () => {
	const text = pl

	it.each([
		[1, '1 badanie'],
		[3, '3 badania'],
		[5, '5 badań'],
		[13, '13 badań'],
		[22, '22 badania'],
	])('%i -> %s', (count, expected) => {
		expect(text.trends.examinationsCount(count)).toBe(expected)
	})

	it('also counts parameters', () => {
		expect(text.trends.parametersCount(2)).toBe('2 parametry')
	})
})
