import { en } from '@/features/i18n/messages/en'
import { pl } from '@/features/i18n/messages/pl'
import type { I18n, Locale } from '@/features/i18n/types/i18n-types'

// Built once, so the context value keeps the same identity and consumers do not re-render for nothing.
const i18nByLocale: Record<Locale, I18n> = {
	pl: { locale: 'pl', t: pl },
	en: { locale: 'en', t: en },
}

export function i18nFor(locale: Locale) {
	return i18nByLocale[locale]
}
