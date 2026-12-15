import { expect, test } from '@playwright/test'

test.use({ viewport: { width: 390, height: 760 } })

test('navigates with the hamburger menu on a phone', async ({ page }) => {
	await page.goto('/')
	const mainNav = page.getByRole('navigation', { name: 'Main' })
	await expect(mainNav).toBeHidden()

	await page.getByRole('button', { name: 'Open menu' }).click()
	await expect(mainNav).toBeVisible()
	await expect(page.getByRole('button', { name: 'Sign out' })).toBeVisible()

	await mainNav.getByRole('link', { name: 'Visits' }).click()
	await expect(page).toHaveURL(/\/visits$/)
	await expect(mainNav).toBeHidden()
	await expect(page.getByRole('button', { name: 'Open menu' })).toHaveAttribute('aria-expanded', 'false')
})
