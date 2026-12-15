import type { DoctorVisit } from '@prisma/client'
import { Label } from '@/shared/ui/label'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { useTranslation } from '@/features/language/hooks/use-translation'
import type { VisitListItem } from '@/features/visits/types/visit-types'
import { formatDateTime } from '@/shared/lib/format'

type VisitSelectProps = { visits: VisitListItem[]; defaultVisitId?: DoctorVisit['id'] }

export function VisitSelect({ visits, defaultVisitId = '' }: VisitSelectProps) {
	const { text, language } = useTranslation()
	return (
		<p className="field max-w-md">
			<Label htmlFor="visit">{text.report.visit}</Label>
			<NativeSelect id="visit" name="visit" defaultValue={defaultVisitId}>
				<NativeSelectOption value="">{text.report.noVisit}</NativeSelectOption>
				{visits.map(({ id, doctor, visitedAt }) => (
					<NativeSelectOption key={id} value={id}>
						{doctor} · {formatDateTime(visitedAt, language)}
					</NativeSelectOption>
				))}
			</NativeSelect>
		</p>
	)
}
