import type { Language } from '@/features/language/types/language-types'

export const LANGUAGES = ['pl', 'en'] as const

export const DEFAULT_LANGUAGE: Language = 'en'

export const LANGUAGE_COOKIE = 'labnote-language'

/** Full names for the language switcher, each written in its own language. */
export const languageNames: Record<Language, string> = {
	pl: 'Polski',
	en: 'English',
}

/** BCP 47 tags for `Intl` formatters. */
export const languageTags: Record<Language, string> = {
	pl: 'pl-PL',
	en: 'en-GB',
}

function isLanguage(value: string | undefined): value is Language {
	return LANGUAGES.some((language) => language === value)
}

/** Polish browsers get Polish, everyone else English. */
function languageFromHeader(acceptLanguage: string | undefined): Language {
	const prefersPolish = acceptLanguage?.toLowerCase().startsWith('pl') ?? false
	return prefersPolish ? 'pl' : DEFAULT_LANGUAGE
}

type LanguageSources = { cookie: string | undefined; acceptLanguage: string | undefined }

/** A language the user picked (cookie) wins over the browser setting. */
export function chooseLanguage({ cookie, acceptLanguage }: LanguageSources): Language {
	if (isLanguage(cookie)) return cookie
	return languageFromHeader(acceptLanguage)
}
