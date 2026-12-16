import { expect, test, type Page } from '@playwright/test'

test('adds a result by hand and flags values out of range', async ({ page }) => {
	await page.goto('/results/new')
	await page.getByLabel('Examination').selectOption({ label: 'Fasting glucose' })
	await page.getByLabel('Laboratory').fill('Diagnostyka')
	await page.getByLabel('Glucose', { exact: true }).fill('104,5')
	await page.getByRole('button', { name: 'Save examination' }).click()

	await expect(page.getByRole('heading', { level: 1, name: 'Fasting glucose' })).toBeVisible()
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
	await expect(page.getByLabel('Hemoglobin', { exact: true })).toHaveValue('13.4')
	await page.getByRole('button', { name: 'Save examination' }).click()

	await expect(page.getByRole('heading', { level: 1, name: 'Complete blood count' })).toBeVisible()
	await expect(page.getByText('Imported from text')).toBeVisible()
	await expect(page.getByTestId('result-WBC').getByText('High')).toBeVisible()
})

/** A printed lab report drawn in the browser and saved as a PNG, like a phone photo of the paper. */
async function photographReport(page: Page) {
	await page.setViewportSize({ width: 900, height: 420 })
	await page.setContent(`
		<main style="font: 22px Arial, sans-serif; padding: 32px; background: white; color: black">
			<h1 style="font-size: 26px">Morfologia krwi</h1>
			<p>Hemoglobina 13,4 g/dl 12,0 - 16,0</p>
			<p>Leukocyty 11,2 tys/µl 4,0 - 10,0</p>
			<p>Płytki krwi 250 tys/µl 150 - 400</p>
		</main>`)
	return page.screenshot({ type: 'png' })
}

test('imports results from a photo of a printed report', async ({ page }) => {
	const photo = await photographReport(page)
	await page.setViewportSize({ width: 1280, height: 720 })
	await page.goto('/import')
	await page
		.getByLabel('…or choose a file')
		.setInputFiles({ name: 'wyniki.png', mimeType: 'image/png', buffer: photo })

	// OCR runs in the browser; the first run also loads the Polish model.
	await expect(page.getByLabel('Hemoglobin', { exact: true })).toHaveValue('13.4', { timeout: 60_000 })
	await expect(page.getByLabel('Report text')).toHaveValue(/Leukocyty/)
	await page.getByRole('button', { name: 'Save examination' }).click()

	await expect(page.getByRole('heading', { level: 1, name: 'Complete blood count' })).toBeVisible()
	await expect(page.getByText('Imported from photo')).toBeVisible()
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
	await expect(page.getByRole('heading', { name: 'Hematology' })).toBeVisible()
	await expect(page.getByRole('heading', { name: 'Lipid panel' })).toBeVisible()
})

test('edits a saved result and then deletes it', async ({ page }) => {
	await page.goto('/results/new')
	await page.getByLabel('Examination').selectOption({ label: 'Fasting glucose' })
	await page.getByLabel('Laboratory').fill('Before edit')
	await page.getByLabel('Glucose', { exact: true }).fill('130')
	await page.getByRole('button', { name: 'Save examination' }).click()
	await expect(page.getByTestId('result-GLU').getByText('High')).toBeVisible()

	await page.getByRole('link', { name: 'Edit' }).click()
	await expect(page.getByLabel('Glucose', { exact: true })).toHaveValue('130')
	await page.getByLabel('Laboratory').fill('After edit')
	await page.getByLabel('Glucose', { exact: true }).fill('88')
	await page.getByRole('button', { name: 'Save examination' }).click()

	await expect(page.getByText('After edit')).toBeVisible()
	await expect(page.getByTestId('result-GLU')).toContainText('88')
	await expect(page.getByTestId('result-GLU').getByText('In range')).toBeVisible()

	page.once('dialog', (dialog) => dialog.accept())
	await page.getByRole('button', { name: 'Delete' }).click()
	await expect(page).toHaveURL(/\/results$/)
	await expect(page.getByText('After edit')).toHaveCount(0)
})
