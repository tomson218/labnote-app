import { use } from 'react'
import { I18nContext } from '@/features/i18n/lib/i18n-context'

/** `const { t, locale } = useI18n()`: texts and the current language. */
export function useI18n() {
	return use(I18nContext)
}
