// Small helpers that create test data in the integration database.
import { listExamTypes } from '@/features/exams/data/exam-type-repository'
import { seedCatalog } from '@/features/exams/lib/seed-catalog'
import type { ExaminationInput } from '@/features/exams/types/exam-types'
import { db } from '@/shared/lib/db'

export async function createUser(name = 'Anna') {
	const id = `user-${name.toLowerCase()}-${Date.now()}`
	return db.user.create({ data: { id, name, email: `${id}@example.com` } })
}

export async function seedExamTypes() {
	await seedCatalog(db)
	const examTypes = await listExamTypes()
	return {
		byCode: (code: string) => {
			const examType = examTypes.find((item) => item.code === code)
			if (!examType) throw new Error(`Missing exam type ${code}`)
			return examType
		},
	}
}

export function buildExamination(
	userId: string,
	examTypeId: string,
	overrides: Partial<ExaminationInput> = {},
): ExaminationInput {
	return {
		userId,
		examTypeId,
		takenAt: new Date('2026-10-01'),
		lab: 'Diagnostyka',
		notes: null,
		source: 'MANUAL',
		results: [{ key: 'GLU', name: 'Glukoza', value: 104, unit: 'mg/dl', refLow: 70, refHigh: 99 }],
		...overrides,
	}
}
