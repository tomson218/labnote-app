// Database access for the exam catalogue. Server only.
import { db } from '@/shared/lib/db'

export function listExamTypes() {
	return db.examType.findMany({
		select: { id: true, code: true, name: true, category: true, parameters: true },
		orderBy: [{ category: 'asc' }, { name: 'asc' }],
	})
}
