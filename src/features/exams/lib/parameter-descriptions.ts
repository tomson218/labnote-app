import type { ParameterDef } from '@prisma/client'
import type { Language } from '@/features/language/types/language-types'

type Description = Record<Language, string>

// One plain sentence per parameter for readers without a doctor's vocabulary. Not medical advice: what the
// value measures, never what a result means for the reader's health.
const whiteCells: Record<string, Description> = {
	NEUT: {
		en: 'The most common white cells; they fight bacteria.',
		pl: 'Najliczniejsze krwinki białe; zwalczają bakterie.',
	},
	LYMPH: {
		en: 'White cells that fight viruses and make antibodies.',
		pl: 'Krwinki białe, które zwalczają wirusy i wytwarzają przeciwciała.',
	},
	MONO: {
		en: 'White cells that clear away germs and damaged cells.',
		pl: 'Krwinki białe, które usuwają drobnoustroje i uszkodzone komórki.',
	},
	EOS: {
		en: 'White cells that react in allergies and parasite infections.',
		pl: 'Krwinki białe, które reagują w alergiach i zakażeniach pasożytami.',
	},
	BASO: {
		en: 'White cells that take part in allergic reactions.',
		pl: 'Krwinki białe, które biorą udział w reakcjach alergicznych.',
	},
}

const shareOfWhiteCells: Description = {
	en: 'As a share of all white cells.',
	pl: 'Jako odsetek wszystkich krwinek białych.',
}

const percentages: Record<string, Description> = Object.fromEntries(
	Object.entries(whiteCells).map(([key, { en, pl }]) => [
		`${key}_PCT`,
		{ en: `${en} ${shareOfWhiteCells.en}`, pl: `${pl} ${shareOfWhiteCells.pl}` },
	]),
)

const descriptions: Record<string, Description> = {
	WBC: { en: 'They defend the body against infection.', pl: 'Bronią organizm przed infekcjami.' },
	RBC: { en: 'They carry oxygen around the body.', pl: 'Przenoszą tlen po całym organizmie.' },
	HGB: {
		en: 'The protein in red cells that carries oxygen.',
		pl: 'Białko w krwinkach czerwonych, które przenosi tlen.',
	},
	HCT: { en: 'The share of the blood made up of red cells.', pl: 'Jaką część krwi stanowią krwinki czerwone.' },
	MCV: { en: 'The average size of a red cell.', pl: 'Średnia wielkość krwinki czerwonej.' },
	MCH: {
		en: 'The average amount of hemoglobin in one red cell.',
		pl: 'Średnia ilość hemoglobiny w jednej krwince czerwonej.',
	},
	MCHC: {
		en: 'How concentrated the hemoglobin inside red cells is.',
		pl: 'Stężenie hemoglobiny w krwinkach czerwonych.',
	},
	PLT: { en: 'They help the blood clot.', pl: 'Pomagają krwi krzepnąć.' },
	RDW: { en: 'How much red cells differ in size.', pl: 'Jak bardzo krwinki czerwone różnią się wielkością.' },
	PDW: { en: 'How much platelets differ in size.', pl: 'Jak bardzo płytki krwi różnią się wielkością.' },
	MPV: { en: 'The average size of a platelet.', pl: 'Średnia wielkość płytki krwi.' },
	PLCR: { en: 'The share of large platelets.', pl: 'Odsetek dużych płytek krwi.' },
	PCT: {
		en: 'The share of the blood volume taken up by platelets.',
		pl: 'Jaką część objętości krwi zajmują płytki.',
	},
	...whiteCells,
	...percentages,
	CHOL: { en: 'All the cholesterol in the blood.', pl: 'Cały cholesterol we krwi.' },
	LDL: {
		en: 'The "bad" cholesterol that can build up in arteries.',
		pl: '„Zły” cholesterol, który może odkładać się w tętnicach.',
	},
	HDL: {
		en: 'The "good" cholesterol that carries fat away from arteries.',
		pl: '„Dobry” cholesterol, który zabiera tłuszcz z tętnic.',
	},
	TG: { en: 'Triglycerides, a type of fat in the blood.', pl: 'Trójglicerydy, rodzaj tłuszczu we krwi.' },
	GLU: { en: 'Blood sugar.', pl: 'Cukier we krwi.' },
	TSH: {
		en: 'A hormone that tells the thyroid how hard to work.',
		pl: 'Hormon, który mówi tarczycy, jak intensywnie pracować.',
	},
	FT4: { en: 'The free thyroid hormone (thyroxine).', pl: 'Wolny hormon tarczycy (tyroksyna).' },
	FE: { en: 'Iron in the blood.', pl: 'Żelazo we krwi.' },
	FERR: { en: "Ferritin, the body's iron store.", pl: 'Ferrytyna, zapas żelaza w organizmie.' },
	VITD: { en: 'The vitamin D level.', pl: 'Poziom witaminy D.' },
	B12: { en: 'Vitamin B12, needed for blood and nerves.', pl: 'Witamina B12, potrzebna krwi i nerwom.' },
	CRP: {
		en: 'A protein that rises with inflammation or infection.',
		pl: 'Białko, które rośnie przy stanie zapalnym lub infekcji.',
	},
	ALT: {
		en: 'A liver enzyme; it rises when liver cells are irritated.',
		pl: 'Enzym wątrobowy; rośnie, gdy komórki wątroby są podrażnione.',
	},
	AST: { en: 'An enzyme found in the liver and muscles.', pl: 'Enzym obecny w wątrobie i mięśniach.' },
	GGTP: { en: 'An enzyme of the liver and bile ducts.', pl: 'Enzym wątroby i dróg żółciowych.' },
	BIL: {
		en: 'Bilirubin, a yellow pigment the liver clears from the blood.',
		pl: 'Bilirubina, żółty barwnik usuwany z krwi przez wątrobę.',
	},
	KREA: {
		en: 'Creatinine, a waste product the kidneys filter out.',
		pl: 'Kreatynina, produkt przemiany usuwany przez nerki.',
	},
}

/** What a parameter measures in one plain sentence, or undefined for parameters without one. */
export function parameterDescription(key: ParameterDef['key'], language: Language) {
	return descriptions[key]?.[language]
}
