import { Link } from '@tanstack/react-router'
import { ArrowLeft } from 'lucide-react'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { Button } from '@/shared/ui/button'

/** A deleted or mistyped result: say so and offer the list, not just "home". */
export function ResultNotFound() {
	const { text } = useTranslation()
	return (
		<section className="page empty-state" role="alert">
			<h1 className="page-title">{text.common.notFoundTitle}</h1>
			<p className="lede">{text.examination.notFound}</p>
			<Button asChild variant="secondary">
				<Link to="/results">
					<ArrowLeft /> {text.examination.backToResults}
				</Link>
			</Button>
		</section>
	)
}
