import { createContext } from 'react'
import { translationFor } from '@/features/language/lib/translations'
import { DEFAULT_LANGUAGE } from '@/features/language/lib/languages'

/** Defaults to English, so components also render in unit tests without a provider. */
export const TranslationContext = createContext(translationFor(DEFAULT_LANGUAGE))
