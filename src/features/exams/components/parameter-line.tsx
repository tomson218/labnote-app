import type { ParameterDef } from '@prisma/client'
import { formatRange } from '@/features/exams/lib/range'

type ParameterLineProps = { parameter: ParameterDef }

export function ParameterLine({ parameter }: ParameterLineProps) {
	return (
		<li className="flex justify-between gap-4 border-t py-2 text-sm first:border-t-0">
			<span>{parameter.name}</span>
			<span className="num text-muted-foreground">
				{formatRange(parameter)} {parameter.unit}
			</span>
		</li>
	)
}
