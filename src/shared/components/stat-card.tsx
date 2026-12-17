import { cn } from '@/shared/lib/utils'

type StatCardProps = {
	value: number
	label: string
	valueClassName?: string
}

export function StatCard({ value, label, valueClassName }: StatCardProps) {
	return (
		<article className="stat">
			<data value={value} className={cn('stat-value', valueClassName)}>
				{value}
			</data>
			<span className="stat-label">{label}</span>
		</article>
	)
}
