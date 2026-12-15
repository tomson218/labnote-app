import type { DoctorVisit } from '@prisma/client'
import type { Translations } from '@/features/language/types/language-types'

/** Doctor types offered in the visit form. The key is stored; the name is shown in the UI language. */
export const specialties = [
	'familyDoctor',
	'internist',
	'cardiologist',
	'endocrinologist',
	'diabetologist',
	'gastroenterologist',
	'hematologist',
	'nephrologist',
	'neurologist',
	'pulmonologist',
	'rheumatologist',
	'gynecologist',
	'urologist',
	'dermatologist',
	'ophthalmologist',
	'orthopedist',
	'psychiatrist',
	'dietitian',
	'other',
] as const

export type Specialty = (typeof specialties)[number]

function isSpecialty(value: string): value is Specialty {
	return specialties.some((specialty) => specialty === value)
}

/** Visits saved before the select existed hold free text, which is shown as it was typed. */
export function specialtyName(text: Translations, specialty: NonNullable<DoctorVisit['specialty']>) {
	if (isSpecialty(specialty)) return text.specialties[specialty]
	return specialty
}

/** Every doctor from earlier visits, once each, in alphabetical order, to pick from in the form. */
export function knownDoctors(visits: Pick<DoctorVisit, 'doctor'>[]) {
	const doctors = new Set(visits.map(({ doctor }) => doctor.trim()))
	return [...doctors].filter(Boolean).toSorted((first, second) => first.localeCompare(second))
}
