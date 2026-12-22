import { Link, useCanGoBack, useRouter } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from '@/features/language/hooks/use-translation'

type BackLinkProps = {
	/** Where to go when this page was opened directly (no in-app history), e.g. `/results`. */
	fallbackTo: '/results'
	fallbackLabel: string
}

/** "← Back" to wherever the user came from (a visit, a trend, a filtered list); else a fixed fallback link. */
export function BackLink({ fallbackTo, fallbackLabel }: BackLinkProps) {
	const { text } = useTranslation()
	const router = useRouter()
	const canGoBack = useCanGoBack()

	function handleBackClick() {
		router.history.back()
	}

	return canGoBack ? (
		<button type="button" className="back-link" onClick={handleBackClick}>
			<ArrowLeft aria-hidden className="size-4" /> {text.common.back}
		</button>
	) : (
		<Link to={fallbackTo} className="back-link">
			<ArrowLeft aria-hidden className="size-4" /> {fallbackLabel}
		</Link>
	)
}
