import type { ExamType } from '@prisma/client'
import { ExamTypeCard } from '@/features/exams/components/exam-type-card'
import type { ExamTypeWithParameters } from '@/features/exams/types/exam-types'

type ExamCategorySectionProps = {
	category: ExamType['category']
	examTypes: ExamTypeWithParameters[]
}

export function ExamCategorySection({ category, examTypes }: ExamCategorySectionProps) {
	return (
		<section className="flex flex-col gap-4">
			<h2 className="section-title">{category}</h2>
			<ul className="card-grid">
				{examTypes.map((examType) => (
					<li key={examType.id}>
						<ExamTypeCard examType={examType} />
					</li>
				))}
			</ul>
		</section>
	)
}
