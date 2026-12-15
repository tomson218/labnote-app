import type { en } from '@/features/i18n/messages/en'
import type { LOCALES } from '@/features/i18n/lib/locales'

export type Locale = (typeof LOCALES)[number]

/** Every language has the same keys as English. */
export type Messages = typeof en

export type ErrorCode = keyof Messages['errors']

export type I18n = { locale: Locale; t: Messages }
