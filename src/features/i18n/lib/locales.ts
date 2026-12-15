import type { Locale } from '@/features/i18n/types/i18n-types'

export const LOCALES = ['pl', 'en'] as const

export const DEFAULT_LOCALE: Locale = 'en'

export const LOCALE_COOKIE = 'labnote-locale'

/** Full names for the language switcher, each written in its own language. */
export const localeNames: Record<Locale, string> = {
	pl: 'Polski',
	en: 'English',
}

/** BCP 47 tags for `Intl` formatters. */
export const intlLocales: Record<Locale, string> = {
	pl: 'pl-PL',
	en: 'en-GB',
}

function isLocale(value: string | undefined): value is Locale {
	return LOCALES.some((locale) => locale === value)
}

/** Polish browsers get Polish, everyone else English. */
function localeFromHeader(acceptLanguage: string | undefined): Locale {
	const prefersPolish = acceptLanguage?.toLowerCase().startsWith('pl') ?? false
	return prefersPolish ? 'pl' : DEFAULT_LOCALE
}

type LocaleSources = { cookie: string | undefined; acceptLanguage: string | undefined }

/** A language the user picked (cookie) wins over the browser setting. */
export function pickLocale({ cookie, acceptLanguage }: LocaleSources): Locale {
	if (isLocale(cookie)) return cookie
	return localeFromHeader(acceptLanguage)
}
