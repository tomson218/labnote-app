import { useTranslation } from '@/features/language/hooks/use-translation'

const placeholderRows = ['first', 'second', 'third', 'fourth', 'fifth']

/** The shape of the result page while it loads, so nothing jumps when the values arrive. */
export function ResultSkeleton() {
	const { text } = useTranslation()
	return (
		<div className="page" role="status">
			<span className="sr-only">{text.common.loading}</span>
			<div className="flex flex-col gap-3" aria-hidden>
				<div className="skeleton h-10 w-2/3 max-w-md" />
				<div className="skeleton h-5 w-56" />
			</div>
			<div className="results-section" aria-hidden>
				<div className="skeleton h-7 w-32" />
				{placeholderRows.map((row) => (
					<div key={row} className="skeleton h-12 w-full" />
				))}
			</div>
		</div>
	)
}
