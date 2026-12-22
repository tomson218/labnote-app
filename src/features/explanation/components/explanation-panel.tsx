import type { Examination } from '@prisma/client'
import { MessageSquareText } from 'lucide-react'
import { useSavedExplanation } from '@/features/explanation/api/queries/saved-explanation-query'
import { useExplainExamination } from '@/features/explanation/api/mutations/explain-examination-mutation'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { translateError } from '@/features/language/lib/translate-error'
import { Button } from '@/shared/ui/button'

type ExplanationPanelProps = { examinationId: Examination['id'] }

function errorCodeOf(error: Error | null) {
	return error?.message ?? 'unexpected'
}

export function ExplanationPanel({ examinationId }: ExplanationPanelProps) {
	const { text, language } = useTranslation()
	const { mutate: explain, error, isPending, isError } = useExplainExamination()
	const { data: saved } = useSavedExplanation(examinationId, language)

	function handleExplainClick() {
		if (isPending) return
		explain({ examinationId, language })
	}

	return (
		<section className="explanation-panel" aria-labelledby="explanation-title" aria-busy={isPending}>
			<header className="flex flex-wrap items-center justify-between gap-3">
				<h2 id="explanation-title" className="section-title">
					{text.explanation.title}
				</h2>
				<Button variant="secondary" onClick={handleExplainClick} aria-disabled={isPending}>
					<MessageSquareText /> {isPending ? text.explanation.thinking : text.explanation.explain}
				</Button>
			</header>
			<p className="field-hint">{text.explanation.disclaimer}</p>
			<div role="status" aria-live="polite">
				{saved && <p className="leading-relaxed whitespace-pre-line">{saved.explanation}</p>}
			</div>
			{isError && (
				<p role="alert" className="field-error">
					{translateError(text, errorCodeOf(error))}
				</p>
			)}
		</section>
	)
}
