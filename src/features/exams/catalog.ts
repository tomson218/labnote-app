import type { ParameterDef } from '@prisma/client'
import type { ExamTypeSeed } from './types'

/**
 * Built-in catalogue of common Polish lab tests (the kind offered by diag.pl and similar labs).
 * Reference ranges are generic adult defaults. The range printed on your own lab report always wins,
 * so it can be overridden per result. To add a test, see .claude/skills/add-exam-type.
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
