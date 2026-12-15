import { expect, test } from '@playwright/test'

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
