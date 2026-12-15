import { en } from '@/features/language/translations/en'
import { pl } from '@/features/language/translations/pl'
import type { Translation, Language } from '@/features/language/types/language-types'

// Built once, so the context value keeps the same identity and consumers do not re-render for nothing.
const translationByLanguage: Record<Language, Translation> = {
	pl: { language: 'pl', text: pl },
	en: { language: 'en', text: en },
}

export function translationFor(language: Language) {
	return translationByLanguage[language]
}
