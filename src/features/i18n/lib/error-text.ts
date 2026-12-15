import { en } from '@/features/i18n/messages/en'
import type { ErrorCode, Messages } from '@/features/i18n/types/i18n-types'

function isErrorCode(code: string): code is ErrorCode {
	return Object.hasOwn(en.errors, code)
}

/** Schemas and server functions return short codes like `resultsRequired`; this turns one into a sentence. */
export function errorText(t: Messages, code: string) {
	if (isErrorCode(code)) return t.errors[code]
	return t.errors.unexpected
}
