import { expect, test } from '@playwright/test'
import { testUser } from '@tests/e2e/test-user'

test('anonymous visitors are sent to the sign-in page', async ({ page }) => {
	await page.goto('/results')
	await expect(page).toHaveURL(/\/login/)
	await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
})

test('shows an error for a wrong password', async ({ page }) => {
	await page.goto('/login')
	await page.getByLabel('E-mail').fill(testUser.email)
	await page.getByLabel('Password').fill('wrong-password-123')
	await page.getByRole('button', { name: 'Sign in' }).click()
	await expect(page.getByRole('alert')).toHaveText('Wrong e-mail or password.')
})

test('signs in and out again', async ({ page }) => {
	await page.goto('/login')
	await page.getByLabel('E-mail').fill(testUser.email)
	await page.getByLabel('Password').fill(testUser.password)
	await page.getByRole('button', { name: 'Sign in' }).click()
	await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()

	await page.getByRole('button', { name: 'Sign out' }).click()
	await expect(page).toHaveURL(/\/login/)
})
