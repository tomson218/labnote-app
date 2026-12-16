import type { Examination } from '@prisma/client'
import { Sparkles } from 'lucide-react'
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
	const { mutate: explain, data, error, isPending, isError } = useExplainExamination()

	function handleExplainClick() {
		explain({ examinationId, language })
	}

	return (
		<section className="explanation-panel" aria-labelledby="explanation-title">
			<header className="flex flex-wrap items-center justify-between gap-3">
				<h2 id="explanation-title" className="section-title">
					{text.explanation.title}
				</h2>
				<Button variant="secondary" onClick={handleExplainClick} disabled={isPending}>
					<Sparkles /> {isPending ? text.explanation.thinking : text.explanation.explain}
				</Button>
			</header>
			<p className="field-hint">{text.explanation.disclaimer}</p>
			{data && <p className="leading-relaxed whitespace-pre-line">{data.explanation}</p>}
			{isError && (
				<p role="alert" className="field-error">
					{translateError(text, errorCodeOf(error))}
				</p>
			)}
		</section>
	)
}
