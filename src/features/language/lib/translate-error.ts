import { en } from '@/features/language/translations/en'
import type { ErrorCode, Translations } from '@/features/language/types/language-types'

function isErrorCode(code: string): code is ErrorCode {
	return Object.hasOwn(en.errors, code)
}

/** Schemas and server functions return short codes like `resultsRequired`; this turns one into a sentence. */
export function translateError(text: Translations, code: string) {
	if (isErrorCode(code)) return text.errors[code]
	return text.errors.unexpected
}
