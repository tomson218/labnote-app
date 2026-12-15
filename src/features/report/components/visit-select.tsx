import { Label } from '@/shared/ui/label'
import { NativeSelect, NativeSelectOption } from '@/shared/ui/native-select'
import { useI18n } from '@/features/i18n/hooks/use-i18n'
import type { VisitListItem } from '@/features/visits/types/visit-types'
import { formatDateTime } from '@/shared/lib/format'

type VisitSelectProps = { visits: VisitListItem[]; defaultVisitId?: string }

export function VisitSelect({ visits, defaultVisitId = '' }: VisitSelectProps) {
	const { t, locale } = useI18n()
	return (
		<p className="field max-w-md">
			<Label htmlFor="visit">{t.report.visit}</Label>
			<NativeSelect id="visit" name="visit" defaultValue={defaultVisitId}>
				<NativeSelectOption value="">{t.report.noVisit}</NativeSelectOption>
				{visits.map(({ id, doctor, visitedAt }) => (
					<NativeSelectOption key={id} value={id}>
						{doctor} · {formatDateTime(visitedAt, locale)}
					</NativeSelectOption>
				))}
			</NativeSelect>
		</p>
	)
}
