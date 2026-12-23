import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ResultsTable } from '@/features/exams/components/results-table'
import { categoryName, examTypeName, parameterName, unitName } from '@/features/exams/lib/catalog-names'
import { parameterDescription } from '@/features/exams/lib/parameter-descriptions'
import { TranslationProvider } from '@/features/language/components/translation-provider'

const hemoglobin = { key: 'HGB', name: 'Hemoglobina', value: 13.4, unit: 'g/dl', refLow: 12, refHigh: 16 }

describe('catalogue names', () => {
	it('are English in the English UI, found by code and key', () => {
		expect(examTypeName({ code: 'MORF', name: 'Morfologia krwi' }, 'en')).toBe('Complete blood count')
		expect(parameterName({ key: 'HGB', name: 'Hemoglobina' }, 'en')).toBe('Hemoglobin')
		expect(categoryName('Hematologia', 'en')).toBe('Hematology')
	})

	it('stay as stored in Polish, and for anything not in the English list', () => {
		expect(examTypeName({ code: 'MORF', name: 'Morfologia krwi' }, 'pl')).toBe('Morfologia krwi')
		expect(parameterName({ key: 'CUSTOM', name: 'Własny parametr' }, 'en')).toBe('Własny parametr')
		expect(categoryName('Alergologia', 'en')).toBe('Alergologia')
	})

	it('write Polish count units the English way in English only', () => {
		expect(unitName('tys/µl', 'en')).toBe('10³/µl')
		expect(unitName('tys/µl', 'pl')).toBe('tys/µl')
		expect(unitName('g/dl', 'en')).toBe('g/dl')
	})

	it('describe every catalogue parameter in both languages', () => {
		expect(parameterDescription('HGB', 'en')).toBeTruthy()
		expect(parameterDescription('HGB', 'pl')).toBeTruthy()
		expect(parameterDescription('NEUT_PCT', 'en')).toBeTruthy()
		expect(parameterDescription('CUSTOM', 'en')).toBeFalsy()
	})

	it('follow the language of the page', () => {
		const { rerender } = render(<ResultsTable results={[hemoglobin]} />)
		expect(screen.getByText('Hemoglobin')).toBeInTheDocument()

		rerender(
			<TranslationProvider language="pl">
				<ResultsTable results={[hemoglobin]} />
			</TranslationProvider>,
		)
		expect(screen.getByText('Hemoglobina')).toBeInTheDocument()
	})
})
