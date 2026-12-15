import { expect, test, type Page } from '@playwright/test'

async function addGlucose(page: Page, takenAt: string, value: string) {
	await page.goto('/results/new')
	await page.getByLabel('Examination').selectOption({ label: 'Glukoza na czczo' })
	await page.getByLabel('Date taken').fill(takenAt)
	await page.getByLabel('Glukoza', { exact: true }).fill(value)
	await page.getByRole('button', { name: 'Save examination' }).click()
	await expect(page.getByRole('heading', { level: 1, name: 'Glukoza na czczo' })).toBeVisible()
}

test('charts the history of a parameter and projects the next value', async ({ page }) => {
	await addGlucose(page, '2025-01-10', '82')
	await addGlucose(page, '2025-02-10', '91')
	await addGlucose(page, '2025-03-10', '100')

	await page.getByRole('link', { name: 'See trends' }).click()

	const card = page.getByTestId('trend-GLU')
	await expect(card.getByRole('heading', { name: 'Glukoza' })).toBeVisible()
	await expect(card.getByRole('figure', { name: 'Glukoza over time' }).locator('svg').first()).toBeVisible()
	await expect(card.getByText('Next (projected)')).toBeVisible()

	await card.getByText('Show values as a table').click()
	await expect(card.getByRole('cell', { name: /Projected/ })).toBeVisible()

	await page.getByRole('link', { name: 'Trends', exact: true }).click()
	await expect(page.getByRole('heading', { name: 'Needs attention' })).toBeVisible()
	await expect(page.getByRole('heading', { level: 3, name: 'Glukoza', exact: true })).toBeVisible()
})
