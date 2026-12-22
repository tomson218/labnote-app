import type { Examination } from '@prisma/client'
import type { Language } from '@/features/language/types/language-types'

export const explanationKeys = {
	saved: (examinationId: Examination['id'], language: Language) => ['explanation', examinationId, language] as const,
}
