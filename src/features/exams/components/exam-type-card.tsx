import { Link } from '@tanstack/react-router'
import { Button } from '@/shared/ui/button'
import { ParameterLine } from '@/features/exams/components/parameter-line'
import type { ExamTypeWithParameters } from '@/features/exams/types/exam-types'
import { useTranslation } from '@/features/language/hooks/use-translation'

type ExamTypeCardProps = { examType: ExamTypeWithParameters }

export function ExamTypeCard({ examType }: ExamTypeCardProps) {
	const { text } = useTranslation()
	const { id, code, name, parameters } = examType
	return (
		<article className="flex flex-col gap-4 surface-pad">
			<header>
				<p className="eyebrow">{code}</p>
				<h3 className="text-2xl">{name}</h3>
			</header>
			<ul className="flex-1">
				{parameters.map((parameter) => (
					<ParameterLine key={parameter.key} parameter={parameter} />
				))}
			</ul>
			<Button asChild variant="secondary" size="sm" className="self-start">
				<Link to="/results/new" search={{ type: id }}>
					{text.common.addResult}
				</Link>
			</Button>
		</article>
	)
}
