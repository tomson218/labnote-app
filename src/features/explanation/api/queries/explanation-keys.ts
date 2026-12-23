import type { Examination } from '@prisma/client'
import type { Language } from '@/features/language/types/language-types'

/** Every key of one examination starts with `explanationKeys.examination(id)`, so an edit can drop them all. */
export const explanationKeys = {
	examination: (examinationId: Examination['id']) => ['explanation', examinationId] as const,
	saved: (examinationId: Examination['id'], language: Language) => ['explanation', examinationId, language] as const,
}
