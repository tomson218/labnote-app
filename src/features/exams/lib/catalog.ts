import type { ParameterDef } from '@prisma/client'
import type { ExamTypeSeed } from '@/features/exams/types/exam-types'

/**
 * Built-in catalogue of common Polish lab tests (the kind offered by diag.pl and similar labs).
 * Reference ranges are generic adult defaults. The range printed on your own lab report always wins,
 * so it can be overridden per result. To add a test, use the add-exam-type skill.
 */
const param = (
	key: string,
	name: string,
	unit: string,
	refLow: number | null,
	refHigh: number | null,
	aliases: string[] = [],
): ParameterDef => ({ key, name, unit, refLow, refHigh, aliases })

export const examCatalog: ExamTypeSeed[] = [
	{
		code: 'MORF',
		name: 'Morfologia krwi',
		category: 'Hematologia',
		description: 'Complete blood count (CBC).',
		parameters: [
			param('WBC', 'Leukocyty', 'tys/µl', 4, 10, ['wbc', 'leukocyty', 'krwinki białe']),
			param('RBC', 'Erytrocyty', 'mln/µl', 3.9, 5.5, ['rbc', 'erytrocyty', 'krwinki czerwone']),
			param('HGB', 'Hemoglobina', 'g/dl', 12, 16, ['hgb', 'hb', 'hemoglobina']),
			param('HCT', 'Hematokryt', '%', 37, 47, ['hct', 'hematokryt']),
			param('MCV', 'MCV', 'fl', 80, 99, ['mcv']),
			param('MCH', 'MCH', 'pg', 27, 31, ['mch']),
			param('MCHC', 'MCHC', 'g/dl', 32, 36, ['mchc']),
			param('PLT', 'Płytki krwi', 'tys/µl', 150, 400, ['plt', 'płytki krwi', 'trombocyty']),
		],
	},
	{
		// The full blood count: the basic panel above plus the indices and the five kinds of white cells,
		// each as a count and as a %. Count and % lines share a name on many reports; the unit tells them apart.
		code: 'MORF5',
		name: 'Morfologia krwi z rozmazem (5-diff)',
		category: 'Hematologia',
		description: 'Complete blood count with a 5-part white cell differential.',
		parameters: [
			param('WBC', 'Leukocyty', 'tys/µl', 4, 10, ['wbc', 'leukocyty', 'krwinki białe']),
			param('RBC', 'Erytrocyty', 'mln/µl', 3.9, 5.5, ['rbc', 'erytrocyty', 'krwinki czerwone']),
			param('HGB', 'Hemoglobina', 'g/dl', 12, 16, ['hgb', 'hb', 'hemoglobina']),
			param('HCT', 'Hematokryt', '%', 37, 47, ['hct', 'hematokryt']),
			param('MCV', 'MCV', 'fl', 80, 99, ['mcv']),
			param('MCH', 'MCH', 'pg', 27, 31, ['mch']),
			param('MCHC', 'MCHC', 'g/dl', 32, 36, ['mchc']),
			param('RDW', 'RDW-CV', '%', 11.5, 14.5, ['rdw-cv', 'rdw cv', 'rdw']),
			param('PLT', 'Płytki krwi', 'tys/µl', 150, 400, ['plt', 'płytki krwi', 'trombocyty']),
			param('PDW', 'PDW', 'fl', 9.8, 16.2, ['pdw']),
			param('MPV', 'MPV', 'fl', 9.4, 12.6, ['mpv']),
			param('PLCR', 'P-LCR', '%', 19.2, 47, ['p-lcr', 'plcr']),
			param('PCT', 'Płytkokryt (PCT)', '%', 0.17, 0.35, ['pct', 'płytkokryt']),
			param('NEUT', 'Neutrofile', 'tys/µl', 1.8, 7.7, ['neutrofile', 'neut#', 'neu#', 'neut', 'neu']),
			param('LYMPH', 'Limfocyty', 'tys/µl', 1, 4.5, ['limfocyty', 'lymph#', 'lym#', 'lymph', 'lym']),
			param('MONO', 'Monocyty', 'tys/µl', 0.2, 1, ['monocyty', 'mono#', 'mon#', 'mono', 'mon']),
			param('EOS', 'Eozynofile', 'tys/µl', null, 0.5, ['eozynofile', 'eos#', 'eo#', 'eos', 'eo']),
			param('BASO', 'Bazofile', 'tys/µl', null, 0.1, ['bazofile', 'baso#', 'bas#', 'baso', 'bas']),
			param('NEUT_PCT', 'Neutrofile %', '%', 40, 70, ['neutrofile %', 'neutrofile', 'neut%', 'neu%', 'neut %']),
			param('LYMPH_PCT', 'Limfocyty %', '%', 20, 45, ['limfocyty %', 'limfocyty', 'lymph%', 'lym%', 'lymph %']),
			param('MONO_PCT', 'Monocyty %', '%', 2, 12, ['monocyty %', 'monocyty', 'mono%', 'mon%', 'mono %']),
			param('EOS_PCT', 'Eozynofile %', '%', null, 5, ['eozynofile %', 'eozynofile', 'eos%', 'eo%', 'eos %']),
			param('BASO_PCT', 'Bazofile %', '%', null, 1, ['bazofile %', 'bazofile', 'baso%', 'bas%', 'baso %']),
		],
	},
	{
		code: 'LIPID',
		name: 'Lipidogram',
		category: 'Biochemia',
		description: 'Lipid panel.',
		parameters: [
			param('CHOL', 'Cholesterol całkowity', 'mg/dl', null, 190, ['cholesterol całkowity', 'chol']),
			param('HDL', 'Cholesterol HDL', 'mg/dl', 45, null, ['hdl', 'cholesterol hdl']),
			param('LDL', 'Cholesterol LDL', 'mg/dl', null, 115, ['ldl', 'cholesterol ldl']),
			param('TG', 'Triglicerydy', 'mg/dl', null, 150, ['tg', 'triglicerydy']),
		],
	},
	{
		code: 'GLU',
		name: 'Glukoza na czczo',
		category: 'Biochemia',
		description: 'Fasting glucose.',
		parameters: [param('GLU', 'Glukoza', 'mg/dl', 70, 99, ['glukoza', 'glu'])],
	},
	{
		code: 'THYROID',
		name: 'Tarczyca (TSH, FT4)',
		category: 'Hormony',
		description: 'Thyroid panel.',
		parameters: [
			param('TSH', 'TSH', 'µIU/ml', 0.27, 4.2, ['tsh']),
			param('FT4', 'FT4', 'ng/dl', 0.93, 1.7, ['ft4', 'wolna tyroksyna']),
		],
	},
	{
		code: 'IRON',
		name: 'Gospodarka żelazem',
		category: 'Biochemia',
		description: 'Iron and ferritin.',
		parameters: [
			param('FE', 'Żelazo', 'µg/dl', 37, 145, ['żelazo', 'fe']),
			param('FERR', 'Ferrytyna', 'ng/ml', 13, 150, ['ferrytyna']),
		],
	},
	{
		code: 'VITD',
		name: 'Witamina D3 (25-OH)',
		category: 'Witaminy',
		description: 'Vitamin D metabolite 25(OH)D.',
		parameters: [param('VITD', '25(OH)D', 'ng/ml', 30, 50, ['witamina d', '25(oh)d', '25-oh'])],
	},
	{
		code: 'B12',
		name: 'Witamina B12',
		category: 'Witaminy',
		description: 'Cobalamin.',
		parameters: [param('B12', 'Witamina B12', 'pg/ml', 197, 771, ['witamina b12', 'b12'])],
	},
	{
		code: 'CRP',
		name: 'CRP',
		category: 'Stan zapalny',
		description: 'C-reactive protein.',
		parameters: [param('CRP', 'CRP', 'mg/l', null, 5, ['crp', 'białko c-reaktywne'])],
	},
	{
		code: 'LIVER',
		name: 'Próby wątrobowe',
		category: 'Biochemia',
		description: 'Liver panel.',
		parameters: [
			param('ALT', 'ALT', 'U/l', null, 35, ['alt', 'alat']),
			param('AST', 'AST', 'U/l', null, 35, ['ast', 'aspat']),
			param('GGTP', 'GGTP', 'U/l', null, 40, ['ggtp', 'ggt']),
			param('BIL', 'Bilirubina całkowita', 'mg/dl', 0.3, 1.2, ['bilirubina']),
		],
	},
	{
		code: 'KREA',
		name: 'Kreatynina',
		category: 'Biochemia',
		description: 'Kidney function marker.',
		parameters: [param('KREA', 'Kreatynina', 'mg/dl', 0.5, 1.1, ['kreatynina'])],
	},
]
