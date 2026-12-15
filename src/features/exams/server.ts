// Server functions: the only bridge between UI and the database.
import { createServerFn } from '@tanstack/react-start'
import { notFound } from '@tanstack/react-router'
import {
  createExamination,
  deleteExamination,
  getExamination,
  listExaminations,
  listExamTypes,
} from './repository'
import { examinationFilterSchema, examinationInputSchema, objectIdSchema } from './schema'

export const fetchExamTypes = createServerFn({ method: 'GET' }).handler(() => listExamTypes())

export const fetchExaminations = createServerFn({ method: 'GET' })
  .validator(examinationFilterSchema)
  .handler(({ data }) => listExaminations(data))

export const fetchExamination = createServerFn({ method: 'GET' })
  .validator(objectIdSchema)
  .handler(async ({ data }) => {
    const examination = await getExamination(data)
    if (!examination) throw notFound()
    return examination
  })

export const saveExamination = createServerFn({ method: 'POST' })
  .validator(examinationInputSchema)
  .handler(({ data }) => createExamination(data))

export const removeExamination = createServerFn({ method: 'POST' })
  .validator(objectIdSchema)
  .handler(({ data }) => deleteExamination(data))
