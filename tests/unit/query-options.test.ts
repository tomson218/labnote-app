import { describe, expect, it, vi } from 'vitest'
import { examinationId, visitId } from '@tests/setup/fixtures'
import { examTypesQueryOptions } from '@/features/exams/api/exam-type-queries'
import {
	examinationKeys,
	examinationQueryOptions,
	examinationsQueryOptions,
} from '@/features/exams/api/examination-queries'
import { visitKeys, visitQueryOptions, visitsQueryOptions } from '@/features/visits/api/visit-queries'
import { createQueryClient } from '@/shared/lib/query-client'

const server = vi.hoisted(() => ({
	fetchExamTypes: vi.fn(),
	fetchExaminations: vi.fn(),
	fetchExamination: vi.fn(),
	fetchVisits: vi.fn(),
	fetchVisit: vi.fn(),
}))
vi.mock('@/features/exams/server/exam-type-functions', () => ({ fetchExamTypes: server.fetchExamTypes }))
vi.mock('@/features/exams/server/examination-functions', () => ({
	fetchExaminations: server.fetchExaminations,
	fetchExamination: server.fetchExamination,
}))
vi.mock('@/features/visits/server/visit-functions', () => ({
	fetchVisits: server.fetchVisits,
	fetchVisit: server.fetchVisit,
}))

describe('query options', () => {
	it('keys every list and detail under one prefix, so a mutation can refresh them all', () => {
		expect(examinationsQueryOptions({ examTypeId: 'x' }).queryKey.slice(0, 1)).toEqual(examinationKeys.all)
		expect(examinationQueryOptions(examinationId).queryKey.slice(0, 1)).toEqual(examinationKeys.all)
		expect(visitQueryOptions(visitId).queryKey.slice(0, 1)).toEqual(visitKeys.all)
	})

	it('loads data through the server functions', async () => {
		const queryClient = createQueryClient()
		server.fetchExamTypes.mockResolvedValue([])
		server.fetchExaminations.mockResolvedValue([])
		server.fetchExamination.mockResolvedValue(null)
		server.fetchVisits.mockResolvedValue([])
		server.fetchVisit.mockResolvedValue(null)

		await queryClient.fetchQuery(examTypesQueryOptions())
		await queryClient.fetchQuery(examinationsQueryOptions())
		await queryClient.fetchQuery(examinationQueryOptions(examinationId))
		await queryClient.fetchQuery(visitsQueryOptions())
		await queryClient.fetchQuery(visitQueryOptions(visitId))

		expect(server.fetchExaminations).toHaveBeenCalledWith({ data: {} })
		expect(server.fetchExamination).toHaveBeenCalledWith({ data: examinationId })
		expect(server.fetchVisit).toHaveBeenCalledWith({ data: visitId })
		expect(server.fetchExamTypes).toHaveBeenCalled()
		expect(server.fetchVisits).toHaveBeenCalled()
	})
})
