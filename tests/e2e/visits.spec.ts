import { expect, test } from '@playwright/test'

test('plans a visit with an examination, edits the notes and deletes it', async ({ page }) => {
	await page.goto('/results/new')
	await page.getByLabel('Examination').selectOption({ label: 'CRP' })
	await page.getByLabel('Date taken').fill('2025-05-05')
	await page.getByLabel('CRP', { exact: true }).fill('12')
	await page.getByRole('button', { name: 'Save examination' }).click()
	await expect(page.getByRole('heading', { level: 1, name: 'CRP' })).toBeVisible()

	await page.goto('/visits/new')
	await page.getByLabel('Date and time').fill('2099-03-01T09:30')
	await page.getByLabel('Doctor', { exact: true }).fill('dr Ewa Lis')
	await page.getByLabel('Type of doctor').selectOption({ label: 'Internist' })
	await page.getByLabel('Notes').fill('Ask about CRP')
	await page.getByRole('checkbox', { name: /CRP/ }).first().check()
	await page.getByRole('button', { name: 'Save visit' }).click()

	const card = page.getByTestId('visit-card').filter({ hasText: 'dr Ewa Lis' })
	await expect(page.getByRole('heading', { name: 'Upcoming' })).toBeVisible()
	await expect(card.getByText('Internist')).toBeVisible()
	await expect(card.getByText('Ask about CRP')).toBeVisible()
	await expect(card.getByRole('link', { name: /CRP/ })).toBeVisible()

	await card.getByRole('link', { name: 'Edit' }).click()
	// The doctor from the visit is now suggested in the doctor field.
	await expect(page.locator('#known-doctors option[value="dr Ewa Lis"]')).toHaveCount(1)
	await page.getByLabel('Notes').fill('CRP is high — repeat in 2 weeks')
	await page.getByRole('button', { name: 'Save visit' }).click()
	await expect(card.getByText('CRP is high — repeat in 2 weeks')).toBeVisible()

	page.once('dialog', (dialog) => dialog.accept())
	await card.getByRole('button', { name: 'Delete' }).click()
	await expect(card).toHaveCount(0)
})

test('deletes a visit from its edit page', async ({ page }) => {
	await page.goto('/visits/new')
	await page.getByLabel('Date and time').fill('2099-04-01T10:00')
	await page.getByLabel('Doctor', { exact: true }).fill('dr Delete Me')
	await page.getByRole('button', { name: 'Save visit' }).click()

	const card = page.getByTestId('visit-card').filter({ hasText: 'dr Delete Me' })
	await card.getByRole('link', { name: 'Edit' }).click()
	// Wait for the edit page: until it loads, the list (with each card's own Delete button) is still on screen.
	await expect(page.getByRole('heading', { level: 1, name: 'dr Delete Me' })).toBeVisible()
	page.once('dialog', (dialog) => dialog.accept())
	await page.getByRole('button', { name: 'Delete' }).click()

	await expect(page).toHaveURL(/\/visits$/)
	await expect(card).toHaveCount(0)
})
