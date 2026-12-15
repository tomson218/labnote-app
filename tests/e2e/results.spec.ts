import { expect, test } from '@playwright/test'

test('adds a result by hand and flags values out of range', async ({ page }) => {
	await page.goto('/results/new')
	await page.getByLabel('Examination').selectOption({ label: 'Glukoza na czczo' })
	await page.getByLabel('Laboratory').fill('Diagnostyka')
	await page.getByLabel('Glukoza', { exact: true }).fill('104,5')
	await page.getByRole('button', { name: 'Save examination' }).click()

	await expect(page.getByRole('heading', { level: 1, name: 'Glukoza na czczo' })).toBeVisible()
	const row = page.getByTestId('result-GLU')
	await expect(row).toContainText('104.5')
	await expect(row.getByText('High')).toBeVisible()
	// Without ANTHROPIC_API_KEY on the server the AI panel is not offered at all.
	await expect(page.getByRole('button', { name: 'Explain my results' })).toHaveCount(0)
})

test('imports results from pasted report text', async ({ page }) => {
	await page.goto('/import')
	await page
		.getByLabel('Report text')
		.fill('Hemoglobina 13,4 g/dl 12,0 - 16,0\nLeukocyty 11,2 tys/µl 4,0 - 10,0\nPLT 250')
	await page.getByRole('button', { name: 'Read results' }).click()

	await expect(page.getByLabel('Examination')).toHaveValue(/.+/)
	await expect(page.getByLabel('Hemoglobina', { exact: true })).toHaveValue('13.4')
	await page.getByRole('button', { name: 'Save examination' }).click()

	await expect(page.getByRole('heading', { level: 1, name: 'Morfologia krwi' })).toBeVisible()
	await expect(page.getByText('Imported from text')).toBeVisible()
	await expect(page.getByTestId('result-WBC').getByText('High')).toBeVisible()
})

test('shows a validation message when no value is entered', async ({ page }) => {
	await page.goto('/results/new')
	await page.getByLabel('Examination').selectOption({ label: 'CRP' })
	await page.getByRole('button', { name: 'Save examination' }).click()
	await expect(page.getByRole('alert')).toHaveText('Enter at least one result.')
})

test('lists the catalogue', async ({ page }) => {
	await page.goto('/catalog')
	await expect(page.getByRole('heading', { name: 'Hematologia' })).toBeVisible()
	await expect(page.getByRole('heading', { name: 'Lipidogram' })).toBeVisible()
})
