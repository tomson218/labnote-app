import { expect, test } from '@playwright/test'

test('switches the whole app to Polish and remembers it', async ({ page }) => {
	await page.goto('/')
	await expect(page.getByRole('link', { name: 'Results', exact: true })).toBeVisible()

	await page.getByRole('button', { name: 'Polski' }).click()

	await expect(page.locator('html')).toHaveAttribute('lang', 'pl')
	await expect(page.getByRole('link', { name: 'Wyniki', exact: true })).toBeVisible()
	await expect(page.getByRole('button', { name: 'Polski' })).toHaveAttribute('aria-pressed', 'true')

	await page.reload()
	await expect(page.getByRole('heading', { name: 'Ostatnie' })).toBeVisible()
})

test.describe('with a Polish browser', () => {
	test.use({ locale: 'pl-PL' })

	test('shows Polish without asking', async ({ page }) => {
		await page.goto('/catalog')
		await expect(page.getByRole('heading', { name: 'Badania', level: 1 })).toBeVisible()
		// Catalogue names stay Polish in the Polish UI.
		await expect(page.getByRole('heading', { name: 'Hematologia' })).toBeVisible()
		await expect(page.getByRole('heading', { name: 'Morfologia krwi', exact: true })).toBeVisible()
		await expect(page.getByRole('heading', { name: 'Morfologia krwi z rozmazem (5-diff)' })).toBeVisible()
	})
})
