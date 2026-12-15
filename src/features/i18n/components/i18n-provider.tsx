import type { ReactNode } from 'react'
import { i18nFor } from '@/features/i18n/lib/dictionaries'
import { I18nContext } from '@/features/i18n/lib/i18n-context'
import type { Locale } from '@/features/i18n/types/i18n-types'

type I18nProviderProps = { locale: Locale; children: ReactNode }

export function I18nProvider({ locale, children }: I18nProviderProps) {
	return <I18nContext value={i18nFor(locale)}>{children}</I18nContext>
}
