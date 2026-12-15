import { expect, test as setup } from '@playwright/test'
import { testUser } from '@tests/e2e/test-user'

setup('register the e2e user', async ({ page }) => {
	await page.goto('/register')
	await page.getByLabel('Name').fill(testUser.name)
	await page.getByLabel('E-mail').fill(testUser.email)
	await page.getByLabel('Password').fill(testUser.password)
	await page.getByRole('button', { name: 'Create account' }).click()

	await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()
	await page.context().storageState({ path: 'tests/e2e/.auth/user.json' })
})
