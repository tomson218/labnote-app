import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/features/i18n/hooks/use-i18n'
import type { TrendGroup } from '@/features/trends/types/trend-types'

type TrendGroupCardProps = { group: TrendGroup }

export function TrendGroupCard({ group }: TrendGroupCardProps) {
	const { t } = useI18n()
	const { examType, trends, examinationCount } = group

	return (
		<article className="flex flex-col gap-3 surface-pad">
			<header>
				<p className="eyebrow">{examType.category}</p>
				<h3 className="text-2xl">{examType.name}</h3>
			</header>
			<p className="text-sm text-muted-foreground">
				{t.trends.examinationsCount(examinationCount)} · {t.trends.parametersCount(trends.length)}
			</p>
			<Button asChild variant="secondary" size="sm" className="self-start">
				<Link to="/trends/$examTypeId" params={{ examTypeId: examType.id }}>
					{t.trends.seeTrends}
				</Link>
			</Button>
		</article>
	)
}
