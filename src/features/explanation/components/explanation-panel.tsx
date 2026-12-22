import type { Examination } from '@prisma/client'
import { MessageSquareText } from 'lucide-react'
import { useSavedExplanation } from '@/features/explanation/api/queries/saved-explanation-query'
import { useExplainExamination } from '@/features/explanation/api/mutations/explain-examination-mutation'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { translateError } from '@/features/language/lib/translate-error'
import { formatDateTime } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'

type ExplanationPanelProps = { examinationId: Examination['id'] }

function errorCodeOf(error: Error | null) {
	return error?.message ?? 'unexpected'
}

function useButtonLabel(isPending: boolean, hasAnswer: boolean) {
	const { text } = useTranslation()
	if (isPending) return text.explanation.thinking
	return hasAnswer ? text.explanation.again : text.explanation.explain
}

export function ExplanationPanel({ examinationId }: ExplanationPanelProps) {
	const { text, language } = useTranslation()
	const { mutate: explain, error, isPending, isError } = useExplainExamination()
	const { data: saved } = useSavedExplanation(examinationId, language)
	const buttonLabel = useButtonLabel(isPending, Boolean(saved))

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
					<MessageSquareText /> {buttonLabel}
				</Button>
			</header>
			<p className="field-hint">{text.explanation.disclaimer}</p>
			{isPending && <div className="route-pending-bar" aria-hidden />}
			<div role="status" aria-live="polite" className="flex flex-col gap-2">
				{saved && <p className="leading-relaxed whitespace-pre-line">{saved.explanation}</p>}
				{saved && (
					<p className="field-hint">
						{text.explanation.explainedAt(formatDateTime(saved.explainedAt, language))}
					</p>
				)}
			</div>
			{isError && (
				<p role="alert" className="field-error">
					{translateError(text, errorCodeOf(error))}
				</p>
			)}
		</section>
	)
}
