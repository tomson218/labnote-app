import { createServerFn } from '@tanstack/react-start'
import { listExamTypes } from '@/features/exams/data/exam-type-repository'

export const fetchExamTypes = createServerFn({ method: 'GET' }).handler(() => listExamTypes())
