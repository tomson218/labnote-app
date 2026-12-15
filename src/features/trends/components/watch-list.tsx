import { useTranslation } from '@/features/language/hooks/use-translation'
import { WatchItem } from '@/features/trends/components/watch-item'
import type { WatchEntry } from '@/features/trends/types/trend-types'

type WatchListProps = { items: WatchEntry[] }

export function WatchList({ items }: WatchListProps) {
	const { text } = useTranslation()
	const isEmpty = items.length === 0

	return (
		<section className="flex flex-col gap-4">
			<h2 className="section-title">{text.trends.watchTitle}</h2>
			{isEmpty && <p className="lede">{text.trends.watchEmpty}</p>}
			<ul className="flex flex-col gap-3">
				{items.map((item) => (
					<WatchItem key={`${item.examType.id}-${item.trend.key}`} item={item} />
				))}
			</ul>
		</section>
	)
}
