// Takes the README screenshots from a running production build.
//
//   pnpm e2e:serve      (terminal 1: build + serve on :3100 against the e2e test database)
//   pnpm screenshots    (terminal 2)
//
// It writes demo data for a demo patient into the e2e database only. No real data is involved.
// No `@/` aliases here: tsx runs this file directly.
import { mkdir } from 'node:fs/promises'
import { chromium, type BrowserContext, type Page } from '@playwright/test'
import { PrismaClient, type ExamType, type ParameterDef, type ResultValue } from '@prisma/client'

const BASE_URL = process.env.SCREENSHOT_URL ?? 'http://localhost:3100'
const OUTPUT_DIR = 'docs/screenshots'
const VIEWPORT = { width: 1440, height: 900 }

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
	await page.goto(`${BASE_URL}/register`)
	await page.getByLabel('Name').fill(demoPatient.name)
	await page.getByLabel('E-mail').fill(demoPatient.email)
	await page.getByLabel('Password').fill(demoPatient.password)
	await page.getByRole('button', { name: 'Create account' }).click()
	await page.waitForURL(`${BASE_URL}/`)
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
			specialty: 'Internist',
			notes: 'Glucose keeps creeping up: diet or more tests?\nCRP was high in November after a cold. Repeat?\nVitamin D: what dose?',
			examinationIds: linked,
		},
	})
	await db.doctorVisit.create({
		data: {
			userId: user.id,
			visitedAt: new Date('2026-06-10T15:00:00'),
			doctor: 'dr Piotr Lis',
			specialty: 'Family doctor',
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

async function shoot(page: Page, name: string) {
	await page.evaluate(() => document.fonts.ready)
	await page.screenshot({ path: `${OUTPUT_DIR}/${name}.png`, fullPage: true })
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

async function main() {
	await mkdir(OUTPUT_DIR, { recursive: true })
	const db = new PrismaClient()
	const browser = await chromium.launch()

	try {
		await removeDemoPatient(db)
		const context = await newContext(browser, 'en')
		const page = await context.newPage()

		await capture(page, '01-login', '/login')
		await register(page)
		const { visit, linked, morphology, glucoseType } = await seedDemoData(db)

		await capture(page, '02-overview', '/')
		await capture(page, '03-results', '/results')
		await capture(page, '04-result-detail', `/results/${morphology?.id}`)
		await capture(page, '05-trends', '/trends')
		await capture(page, '06-trend-glucose', `/trends/${glucoseType?.id}`)
		await capture(page, '07-visits', '/visits')

		const reportSearch = new URLSearchParams({ ids: JSON.stringify(linked), visit: JSON.stringify(visit.id) })
		await capture(page, '08-report', `/report?${reportSearch}`)

		await page.goto(`${BASE_URL}/import`, { waitUntil: 'networkidle' })
		await page.getByLabel('Report text').fill(sampleReport)
		await page.getByRole('button', { name: /Read results/ }).click()
		await page.getByRole('button', { name: 'Save examination' }).waitFor()
		await shoot(page, '09-import')

		await page.goto(`${BASE_URL}/visits/new`, { waitUntil: 'networkidle' })
		await page.getByRole('button', { name: 'Save visit' }).click()
		await page.getByText('Enter the doctor.').waitFor()
		await shoot(page, '10-visit-form-validation')

		const polish = await newContext(browser, 'pl')
		await polish.addCookies(await context.cookies())
		await polish.addCookies([{ name: 'labnote-language', value: 'pl', url: BASE_URL }])
		await capture(await polish.newPage(), '11-overview-polish', '/')
	} finally {
		await browser.close()
		await db.$disconnect()
	}
}

await main()
