import { Link } from '@tanstack/react-router'
import { Button } from '@/shared/ui/button'
import { useTranslation } from '@/features/language/hooks/use-translation'
import type { TrendGroup } from '@/features/trends/types/trend-types'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'

type TrendGroupCardProps = { group: TrendGroup }

export function TrendGroupCard({ group }: TrendGroupCardProps) {
	const { text } = useTranslation()
	const { examTypeName, categoryName } = useCatalogNames()
	const { examType, trends, examinationCount } = group

	return (
		<article className="flex flex-col gap-3 surface-pad">
			<header>
				<p className="eyebrow">{categoryName(examType.category)}</p>
				<h3 className="text-2xl">{examTypeName(examType)}</h3>
			</header>
			<p className="text-sm text-muted-foreground">
				{text.trends.examinationsCount(examinationCount)} · {text.trends.parametersCount(trends.length)}
			</p>
			<Button asChild variant="secondary" size="sm" className="self-start">
				<Link to="/trends/$examTypeId" params={{ examTypeId: examType.id }}>
					{text.trends.seeTrends}
				</Link>
			</Button>
		</article>
	)
}
