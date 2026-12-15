// Runs against the second MongoDB (mongo-test). See tests/setup/integration.ts.
import { describe, expect, it } from 'vitest'
import { createExamination } from '@/features/exams/data/examination-repository'
import {
	createVisit,
	deleteVisit,
	getVisit,
	listVisits,
	ownExaminationIds,
	updateVisit,
} from '@/features/visits/data/visit-repository'
import type { VisitPayload } from '@/features/visits/types/visit-types'
import { buildExamination, createUser, seedExamTypes } from '@tests/setup/integration-factories'

function buildVisit(overrides: Partial<VisitPayload> = {}): VisitPayload {
	return {
		visitedAt: new Date('2026-11-20T10:30:00Z'),
		doctor: 'dr Anna Nowak',
		specialty: 'endokrynolog',
		notes: 'Zapytać o TSH',
		examinationIds: [],
		...overrides,
	}
}

describe('visit repository', () => {
	it('creates, lists newest first, updates and deletes visits', async () => {
		const user = await createUser()
		const older = await createVisit({ ...buildVisit({ visitedAt: new Date('2026-01-10') }), userId: user.id })
		const newer = await createVisit({ ...buildVisit({ doctor: 'dr Jan Kowalski' }), userId: user.id })

		expect((await listVisits(user.id)).map(({ id }) => id)).toEqual([newer.id, older.id])

		expect(await updateVisit(user.id, older.id, buildVisit({ notes: 'Po wizycie: kontrola za 3 miesiące' }))).toBe(
			1,
		)
		expect((await getVisit(user.id, older.id))?.notes).toBe('Po wizycie: kontrola za 3 miesiące')

		expect(await deleteVisit(user.id, older.id)).toBe(1)
		expect(await listVisits(user.id)).toHaveLength(1)
	})

	it("never shows, changes or deletes another user's visit", async () => {
		const anna = await createUser('Anna')
		const ewa = await createUser('Ewa')
		const { id } = await createVisit({ ...buildVisit(), userId: anna.id })

		expect(await listVisits(ewa.id)).toEqual([])
		expect(await getVisit(ewa.id, id)).toBeNull()
		expect(await updateVisit(ewa.id, id, buildVisit({ doctor: 'hacked' }))).toBe(0)
		expect(await deleteVisit(ewa.id, id)).toBe(0)
		expect((await getVisit(anna.id, id))?.doctor).toBe('dr Anna Nowak')
	})

	it("keeps only the user's own examinations when linking", async () => {
		const { byCode } = await seedExamTypes()
		const anna = await createUser('Anna')
		const ewa = await createUser('Ewa')
		const glucose = byCode('GLU')
		const own = await createExamination(buildExamination(anna.id, glucose.id))
		const foreign = await createExamination(buildExamination(ewa.id, glucose.id))

		expect(await ownExaminationIds(anna.id, [own.id, foreign.id])).toEqual([own.id])
	})
})
