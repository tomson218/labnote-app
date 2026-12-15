import { ArrowDownRight, ArrowRight, ArrowUpRight } from 'lucide-react'

type ChangeArrowProps = { change: number }

const arrowProps = { className: 'size-4 text-muted-foreground', 'aria-hidden': true } as const

/** Up, down or flat, for the direction of a change. */
export function ChangeArrow({ change }: ChangeArrowProps) {
	if (change > 0) return <ArrowUpRight {...arrowProps} />
	if (change < 0) return <ArrowDownRight {...arrowProps} />
	return <ArrowRight {...arrowProps} />
}
