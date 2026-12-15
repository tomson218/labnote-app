import { createContext } from 'react'
import { i18nFor } from '@/features/i18n/lib/dictionaries'
import { DEFAULT_LOCALE } from '@/features/i18n/lib/locales'

/** Defaults to English, so components also render in unit tests without a provider. */
export const I18nContext = createContext(i18nFor(DEFAULT_LOCALE))
