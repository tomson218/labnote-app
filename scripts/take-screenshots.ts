// Takes the README screenshots from a running production build.
//
//   pnpm e2e:serve      (terminal 1: build + serve on :3100 against the e2e test database)
//   pnpm screenshots    (terminal 2)
//
// It also takes phone-sized shots (16–20) that show the hamburger menu.
// It writes demo data for a demo patient into the e2e database only. No real data is involved.
// No `@/` aliases here: tsx runs this file directly.
import { mkdir } from 'node:fs/promises'
import { chromium, type Browser, type BrowserContext, type Page } from '@playwright/test'
import { PrismaClient, type ExamType, type ParameterDef, type ResultValue } from '@prisma/client'

const BASE_URL = process.env.SCREENSHOT_URL ?? 'http://localhost:3100'
const OUTPUT_DIR = 'docs/screenshots'
const VIEWPORT = { width: 1440, height: 900 }
/** A typical phone (iPhone 13 / 14 size). Below the `xl` breakpoint the header collapses into the hamburger menu. */
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }

const demoPatient = { name: 'Demo Patient', email: 'demo.patient@example.com', password: 'demo-password-123' }

type DemoExamination = { code: ExamType['code']; takenAt: string; lab: string; values?: Record<string, number> }

const demoExaminations: DemoExamination[] = [
	{ code: 'GLU', takenAt: '2026-06-02', lab: 'Diagnostyka, Kraków', values: { GLU: 86 } },
	{ code: 'GLU', takenAt: '2026-08-04', lab: 'Diagnostyka, Kraków', values: { GLU: 90 } },
	{ code: 'GLU', takenAt: '2026-10-01', lab: 'Diagnostyka, Kraków', values: { GLU: 94 } },
	{ code: 'GLU', takenAt: '2026-12-01', lab: 'Diagnostyka, Kraków', values: { GLU: 98 } },
	{ code: 'LIPID', takenAt: '2026-06-02', lab: 'Diagnostyka, Kraków' },
	{ code: 'VITD', takenAt: '2026-09-15', lab: 'Alab', values: { VITD: 18 } },
	{ code: 'THYROID', takenAt: '2026-10-01', lab: 'Diagnostyka, Kraków' },
	{ code: 'MORF', takenAt: '2026-11-20', lab: 'Diagnostyka, Kraków', values: { WBC: 11.2, HGB: 13.4 } },
	{ code: 'CRP', takenAt: '2026-11-20', lab: 'Diagnostyka, Kraków', values: { CRP: 12 } },
]

const sampleReport = `Hemoglobina 13,4 g/dl 12,0 - 16,0
Leukocyty 11,2 tys/µl 4,0 - 10,0
Płytki krwi 250 tys/µl 150 - 400`

/** A value inside the range, so only the values we pick on purpose are flagged. */
function typicalValue({ refLow, refHigh }: ParameterDef) {
	if (refLow !== null && refHigh !== null) return Math.round(((refLow + refHigh) / 2) * 10) / 10
	if (refHigh !== null) return Math.round(refHigh * 0.5 * 10) / 10
	return Math.round((refLow ?? 1) * 1.5 * 10) / 10
}

function resultsFor(examType: ExamType, values: Record<string, number> = {}): ResultValue[] {
	return examType.parameters.map((parameter) => {
		const { key, name, unit, refLow, refHigh } = parameter
		return { key, name, unit, refLow, refHigh, value: values[key] ?? typicalValue(parameter) }
	})
}

async function removeDemoPatient(db: PrismaClient) {
	const user = await db.user.findUnique({ where: { email: demoPatient.email } })
	if (!user) return
	await db.examination.deleteMany({ where: { userId: user.id } })
	await db.doctorVisit.deleteMany({ where: { userId: user.id } })
	await db.session.deleteMany({ where: { userId: user.id } })
	await db.account.deleteMany({ where: { userId: user.id } })
	await db.user.delete({ where: { id: user.id } })
}

async function register(page: Page) {
	await page.goto(`${BASE_URL}/register`, { waitUntil: 'networkidle' })
	await page.getByLabel('Name').fill(demoPatient.name)
	await page.getByLabel('E-mail').fill(demoPatient.email)
	await page.getByLabel('Password').fill(demoPatient.password)
	await shoot(page, '01-register')
	await page.getByRole('button', { name: 'Create account' }).click()
	await page.waitForURL(`${BASE_URL}/`)
}

async function signOutAndIn(page: Page) {
	await page.getByRole('button', { name: 'Sign out' }).click()
	await page.waitForURL(/\/login/)
	await page.getByLabel('E-mail').fill(demoPatient.email)
	await page.getByLabel('Password').fill(demoPatient.password)
	await shoot(page, '02-login')
	await page.getByRole('button', { name: 'Sign in' }).click()
	await page.waitForURL(`${BASE_URL}/`)
}

/** A printed lab report drawn in the browser, used like a phone photo of the paper. */
async function photographReport(browser: Browser) {
	const page = await browser.newPage({ viewport: { width: 900, height: 420 } })
	await page.setContent(`
		<main style="font: 22px Arial, sans-serif; padding: 32px; background: white; color: black">
			<h1 style="font-size: 26px">Morfologia krwi</h1>
			${sampleReport
				.split('\n')
				.map((line) => `<p>${line}</p>`)
				.join('')}
		</main>`)
	const photo = await page.screenshot({ type: 'png' })
	await page.close()
	return photo
}

async function seedDemoData(db: PrismaClient) {
	const user = await db.user.findUniqueOrThrow({ where: { email: demoPatient.email } })
	const examTypes = await db.examType.findMany()
	const examTypeByCode = new Map(examTypes.map((examType) => [examType.code, examType]))

	const examinations = await Promise.all(
		demoExaminations.map(({ code, takenAt, lab, values }) => {
			const examType = examTypeByCode.get(code)
			if (!examType) throw new Error(`Exam type ${code} is missing. Run the e2e setup or pnpm db:seed first.`)
			return db.examination.create({
				data: {
					userId: user.id,
					examTypeId: examType.id,
					takenAt: new Date(takenAt),
					lab,
					source: 'MANUAL',
					results: resultsFor(examType, values),
				},
			})
		}),
	)

	const latestOf = (code: string) =>
		examinations
			.filter(({ examTypeId }) => examTypeId === examTypeByCode.get(code)?.id)
			.toSorted((a, b) => b.takenAt.getTime() - a.takenAt.getTime())[0]
	const linked = [latestOf('GLU'), latestOf('MORF'), latestOf('CRP')].flatMap((examination) =>
		examination ? [examination.id] : [],
	)

	const visit = await db.doctorVisit.create({
		data: {
			userId: user.id,
			visitedAt: new Date('2027-01-12T09:30:00'),
			doctor: 'dr Anna Nowak',
			specialty: 'internist',
			notes: 'Glucose keeps creeping up: diet or more tests?\nCRP was high in November after a cold. Repeat?\nVitamin D: what dose?',
			examinationIds: linked,
		},
	})
	await db.doctorVisit.create({
		data: {
			userId: user.id,
			visitedAt: new Date('2026-06-10T15:00:00'),
			doctor: 'dr Piotr Lis',
			specialty: 'familyDoctor',
			notes: 'Yearly check-up. Everything in range.',
			examinationIds: [],
		},
	})

	return { visit, linked, morphology: latestOf('MORF'), glucoseType: examTypeByCode.get('GLU') }
}

async function capture(page: Page, name: string, path: string) {
	await page.goto(`${BASE_URL}${path}`, { waitUntil: 'networkidle' })
	await shoot(page, name)
}

async function shoot(page: Page, name: string, { fullPage = true } = {}) {
	await page.evaluate(() => document.fonts.ready)
	await page.screenshot({ path: `${OUTPUT_DIR}/${name}.png`, fullPage })
	console.log(`saved ${OUTPUT_DIR}/${name}.png`)
}

async function newContext(browser: Awaited<ReturnType<typeof chromium.launch>>, language: string) {
	const context: BrowserContext = await browser.newContext({
		viewport: VIEWPORT,
		colorScheme: 'dark',
		locale: 'en-GB',
	})
	await context.addCookies([{ name: 'labnote-language', value: language, url: BASE_URL }])
	return context
}

type PhoneShots = { signedIn: BrowserContext; morphologyId: string | undefined; glucoseTypeId: string | undefined }

/** One phone screen per shot (not the whole page), so they line up side by side in the README. */
async function capturePhone(browser: Browser, { signedIn, morphologyId, glucoseTypeId }: PhoneShots) {
	const phone = await browser.newContext({ ...PHONE, colorScheme: 'dark', locale: 'en-GB' })
	await phone.addCookies(await signedIn.cookies())
	const page = await phone.newPage()
	const screen = { fullPage: false }

	await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' })
	await shoot(page, '16-phone-overview', screen)

	await page.getByRole('button', { name: 'Open menu' }).click()
	await page.getByRole('navigation', { name: 'Main' }).waitFor()
	await shoot(page, '17-phone-menu-open', screen)

	await page.goto(`${BASE_URL}/results/${morphologyId}`, { waitUntil: 'networkidle' })
	await shoot(page, '18-phone-result-detail', screen)

	await page.goto(`${BASE_URL}/trends/${glucoseTypeId}`, { waitUntil: 'networkidle' })
	await shoot(page, '19-phone-trend-glucose', screen)

	await page.goto(`${BASE_URL}/visits`, { waitUntil: 'networkidle' })
	await shoot(page, '20-phone-visits', screen)
	await phone.close()
}

async function main() {
	await mkdir(OUTPUT_DIR, { recursive: true })
	const db = new PrismaClient()
	const browser = await chromium.launch()

	try {
		await removeDemoPatient(db)
		const context = await newContext(browser, 'en')
		const page = await context.newPage()

		await register(page)
		const { visit, linked, morphology, glucoseType } = await seedDemoData(db)
		await signOutAndIn(page)

		await capture(page, '03-overview', '/')
		await capture(page, '04-results', '/results')
		await capture(page, '05-result-detail', `/results/${morphology?.id}`)

		await page.goto(`${BASE_URL}/results/new?type=${glucoseType?.id}`, { waitUntil: 'networkidle' })
		await page.getByLabel('Laboratory').fill('Diagnostyka, Kraków')
		// Letters are dropped while typing: only "104,5" lands in the field.
		await page.getByLabel('Glucose', { exact: true }).pressSequentially('1o04,5 mg')
		await shoot(page, '06-add-result')

		await page.goto(`${BASE_URL}/import`, { waitUntil: 'networkidle' })
		await page.getByLabel('…or choose a file').setInputFiles({
			name: 'wyniki.png',
			mimeType: 'image/png',
			buffer: await photographReport(browser),
		})
		await page.getByRole('button', { name: 'Save examination' }).waitFor({ timeout: 60_000 })
		await shoot(page, '07-import-photo')

		await capture(page, '08-trends', '/trends')
		await capture(page, '09-trend-glucose', `/trends/${glucoseType?.id}`)
		await capture(page, '10-visits', '/visits')

		await page.goto(`${BASE_URL}/visits/new`, { waitUntil: 'networkidle' })
		await page.getByLabel('Date and time').fill('2027-02-03T11:00')
		await page.getByLabel('Doctor', { exact: true }).fill('dr Anna Nowak')
		await page.getByLabel('Type of doctor').selectOption({ label: 'Endocrinologist' })
		await page.getByLabel('Notes').fill('Bring the glucose trend. Ask about an HbA1c test.')
		await page.getByRole('checkbox').first().check()
		await shoot(page, '11-visit-form')

		await page.goto(`${BASE_URL}/visits/new`, { waitUntil: 'networkidle' })
		await page.getByRole('button', { name: 'Save visit' }).click()
		await page.getByText('Enter the doctor.').waitFor()
		await shoot(page, '12-visit-form-validation')

		const visitReport = new URLSearchParams({ ids: JSON.stringify(linked), visit: JSON.stringify(visit.id) })
		await capture(page, '13-report-visit', `/report?${visitReport}`)

		await page.goto(`${BASE_URL}/report`, { waitUntil: 'networkidle' })
		await page.getByLabel('Compare one examination over time').selectOption({ label: 'Fasting glucose' })
		await page.getByRole('button', { name: 'Pick all' }).click()
		await page.getByRole('button', { name: 'Show report' }).click()
		await page.getByText('Changes over time').waitFor()
		await shoot(page, '14-report-compare')

		const polish = await newContext(browser, 'pl')
		await polish.addCookies(await context.cookies())
		await polish.addCookies([{ name: 'labnote-language', value: 'pl', url: BASE_URL }])
		await capture(await polish.newPage(), '15-overview-polish', '/')

		await capturePhone(browser, { signedIn: context, morphologyId: morphology?.id, glucoseTypeId: glucoseType?.id })
	} finally {
		await browser.close()
		await db.$disconnect()
	}
}

await main()
