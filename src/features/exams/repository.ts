// Data access only. Never import this from components — go through ./server.ts server functions.
import { db } from '@/lib/db'
import type { ExaminationInput } from './types'

const examTypeSummary = { id: true, code: true, name: true, category: true } as const

export const listExamTypes = () =>
  db.examType.findMany({
    select: { ...examTypeSummary, parameters: true },
    orderBy: [{ category: 'asc' }, { name: 'asc' }],
  })

export const listExaminations = (filter: { examTypeId?: string } = {}) =>
  db.examination.findMany({
    where: { examTypeId: filter.examTypeId },
    select: {
      id: true,
      takenAt: true,
      lab: true,
      source: true,
      results: true,
      examType: { select: examTypeSummary },
    },
    orderBy: { takenAt: 'desc' },
  })

export const getExamination = (id: string) =>
  db.examination.findUnique({
    where: { id },
    include: { examType: { select: examTypeSummary } },
  })

export const createExamination = (input: ExaminationInput) =>
  db.examination.create({ data: input, select: { id: true } })

export const deleteExamination = (id: string) =>
  db.examination.delete({ where: { id }, select: { id: true } })
