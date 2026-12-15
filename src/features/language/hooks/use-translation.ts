import { use } from 'react'
import { TranslationContext } from '@/features/language/lib/translation-context'

/** `const { text, language } = useTranslation()`: the texts in the chosen language, and the language itself. */
export function useTranslation() {
	return use(TranslationContext)
}
