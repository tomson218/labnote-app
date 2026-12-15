import type { en } from '@/features/language/translations/en'
import type { LANGUAGES } from '@/features/language/lib/languages'

export type Language = (typeof LANGUAGES)[number]

/** Every language has the same keys as English. */
export type Translations = typeof en

export type ErrorCode = keyof Translations['errors']

export type Translation = { language: Language; text: Translations }
