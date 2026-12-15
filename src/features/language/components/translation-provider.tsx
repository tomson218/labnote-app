import type { ReactNode } from 'react'
import { translationFor } from '@/features/language/lib/translations'
import { TranslationContext } from '@/features/language/lib/translation-context'
import type { Language } from '@/features/language/types/language-types'

type TranslationProviderProps = { language: Language; children: ReactNode }

export function TranslationProvider({ language, children }: TranslationProviderProps) {
	return <TranslationContext value={translationFor(language)}>{children}</TranslationContext>
}
