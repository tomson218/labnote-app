import type { ParameterDef } from '@prisma/client'
import { formatRange } from '@/features/exams/lib/range'
import { useCatalogNames } from '@/features/exams/hooks/use-catalog-names'

type ParameterLineProps = { parameter: ParameterDef }

export function ParameterLine({ parameter }: ParameterLineProps) {
	const { parameterName } = useCatalogNames()
	return (
		<li className="flex justify-between gap-4 border-t py-2 text-sm first:border-t-0">
			<span>{parameterName(parameter)}</span>
			<span className="num text-muted-foreground">
				{formatRange(parameter)} {parameter.unit}
			</span>
		</li>
	)
}
