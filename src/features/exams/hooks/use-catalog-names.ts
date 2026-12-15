import type { ExamType, ParameterDef } from '@prisma/client'
import { categoryName, examTypeName, parameterName } from '@/features/exams/lib/catalog-names'
import { useTranslation } from '@/features/language/hooks/use-translation'

/** Names of exam types, parameters and categories in the language of the UI. */
export function useCatalogNames() {
	const { language } = useTranslation()
	return {
		examTypeName: (examType: Pick<ExamType, 'code' | 'name'>) => examTypeName(examType, language),
		parameterName: (parameter: Pick<ParameterDef, 'key' | 'name'>) => parameterName(parameter, language),
		categoryName: (category: ExamType['category']) => categoryName(category, language),
	}
}
