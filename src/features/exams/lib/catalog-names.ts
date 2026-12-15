import type { ExamType, ParameterDef } from '@prisma/client'
import type { Language } from '@/features/language/types/language-types'

// The catalogue is stored in Polish (like Polish lab reports). These are the English names, found by the
// stable `code` of an exam type and `key` of a parameter. Anything missing here keeps its stored name.

const englishExamTypeNames: Partial<Record<ExamType['code'], string>> = {
	MORF: 'Complete blood count',
	LIPID: 'Lipid panel',
	GLU: 'Fasting glucose',
	THYROID: 'Thyroid (TSH, FT4)',
	IRON: 'Iron studies',
	VITD: 'Vitamin D3 (25-OH)',
	B12: 'Vitamin B12',
	CRP: 'CRP',
	LIVER: 'Liver function tests',
	KREA: 'Creatinine',
}

const englishParameterNames: Partial<Record<ParameterDef['key'], string>> = {
	WBC: 'White blood cells',
	RBC: 'Red blood cells',
	HGB: 'Hemoglobin',
	HCT: 'Hematocrit',
	PLT: 'Platelets',
	CHOL: 'Total cholesterol',
	HDL: 'HDL cholesterol',
	LDL: 'LDL cholesterol',
	TG: 'Triglycerides',
	GLU: 'Glucose',
	FE: 'Iron',
	FERR: 'Ferritin',
	B12: 'Vitamin B12',
	BIL: 'Total bilirubin',
	KREA: 'Creatinine',
}

const englishCategoryNames: Partial<Record<ExamType['category'], string>> = {
	Hematologia: 'Hematology',
	Biochemia: 'Biochemistry',
	Hormony: 'Hormones',
	Witaminy: 'Vitamins',
	'Stan zapalny': 'Inflammation',
}

export function examTypeName({ code, name }: Pick<ExamType, 'code' | 'name'>, language: Language) {
	if (language === 'en') return englishExamTypeNames[code] ?? name
	return name
}

export function parameterName({ key, name }: Pick<ParameterDef, 'key' | 'name'>, language: Language) {
	if (language === 'en') return englishParameterNames[key] ?? name
	return name
}

export function categoryName(category: ExamType['category'], language: Language) {
	if (language === 'en') return englishCategoryNames[category] ?? category
	return category
}
