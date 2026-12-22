import { useTranslation } from '@/features/language/hooks/use-translation'

/** Shown by the router when a page's data takes longer than a moment to load. */
export function RoutePending() {
	const { text } = useTranslation()
	return (
		<div className="route-pending" role="status">
			<span className="route-pending-bar" aria-hidden />
			<span className="sr-only">{text.common.loading}</span>
		</div>
	)
}
