import { expect, test, type Page } from '@playwright/test'

test('builds a printable report from picked examinations', async ({ page }) => {
	await page.goto('/results/new')
	await page.getByLabel('Examination').selectOption({ label: 'Vitamin D3 (25-OH)' })
	await page.getByLabel('Date taken').fill('2025-06-01')
	await page.getByLabel('25(OH)D', { exact: true }).fill('18')
	await page.getByRole('button', { name: 'Save examination' }).click()
	await expect(page.getByRole('heading', { level: 1, name: 'Vitamin D3 (25-OH)' })).toBeVisible()

	await page.getByRole('link', { name: 'Report', exact: true }).click()
	await expect(page.getByRole('heading', { name: 'Nothing picked yet' })).toBeVisible()

	await page.getByRole('checkbox', { name: /Vitamin D3/ }).check()
	await page.getByRole('button', { name: 'Show report' }).click()

	await expect(page).toHaveURL(/ids=/)
	const sheet = page.getByRole('article', { name: 'Laboratory results' })
	await expect(sheet.getByRole('heading', { name: 'Vitamin D3 (25-OH)' })).toBeVisible()
	await expect(sheet.getByText('Low', { exact: true })).toBeVisible()
	await expect(sheet.getByText('40% below the norm')).toBeVisible()

	await page.emulateMedia({ media: 'print' })
	await expect(page.getByRole('button', { name: 'Print / save as PDF' })).toBeHidden()
	await expect(page.getByRole('navigation', { name: 'Main' })).toBeHidden()
	await expect(sheet).toBeVisible()
})

async function addVitaminB12(page: Page, takenAt: string, value: string) {
	await page.goto('/results/new')
	await page.getByLabel('Examination').selectOption({ label: 'Vitamin B12' })
	await page.getByLabel('Date taken').fill(takenAt)
	await page.getByLabel('Vitamin B12', { exact: true }).fill(value)
	await page.getByRole('button', { name: 'Save examination' }).click()
	await expect(page.getByRole('heading', { level: 1, name: 'Vitamin B12' })).toBeVisible()
}

test('compares one examination over time in the report', async ({ page }) => {
	await addVitaminB12(page, '2025-02-01', '150')
	await addVitaminB12(page, '2025-08-01', '300')

	await page.goto('/report')
	await page.getByLabel('Compare one examination over time').selectOption({ label: 'Vitamin B12' })
	await page.getByRole('button', { name: 'Pick all' }).click()
	await page.getByRole('button', { name: 'Show report' }).click()

	const comparison = page.getByTestId('comparison-B12')
	await expect(comparison.getByText('Changes over time')).toBeVisible()
	const row = comparison.getByTestId('comparison-row-B12')
	await expect(row.getByText('150', { exact: true })).toHaveAttribute('data-flag', 'low')
	await expect(row.getByText('300', { exact: true })).toHaveAttribute('data-flag', 'normal')
	await expect(row).toContainText('+150 pg/ml (+100%)')
})
