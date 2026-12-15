import { describe, expect, it } from 'vitest'
import { errorText } from '@/features/i18n/lib/error-text'
import { pickLocale } from '@/features/i18n/lib/locales'
import { en } from '@/features/i18n/messages/en'
import { pl } from '@/features/i18n/messages/pl'
import { formatDate, formatNumber } from '@/shared/lib/format'

describe('pickLocale', () => {
	it('prefers the language saved in the cookie', () => {
		expect(pickLocale({ cookie: 'en', acceptLanguage: 'pl-PL,pl;q=0.9' })).toBe('en')
	})

	it('falls back to the browser language', () => {
		expect(pickLocale({ cookie: undefined, acceptLanguage: 'pl-PL,pl;q=0.9' })).toBe('pl')
	})

	it('ignores an unknown cookie value and defaults to English', () => {
		expect(pickLocale({ cookie: 'de', acceptLanguage: 'de-DE' })).toBe('en')
		expect(pickLocale({ cookie: undefined, acceptLanguage: undefined })).toBe('en')
	})
})

describe('errorText', () => {
	it('translates a known error code', () => {
		expect(errorText(pl, 'resultsRequired')).toBe(pl.errors.resultsRequired)
		expect(errorText(en, 'resultsRequired')).toBe(en.errors.resultsRequired)
	})

	it('shows a generic message for an unknown code', () => {
		expect(errorText(en, 'somethingNew')).toBe(en.errors.unexpected)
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
