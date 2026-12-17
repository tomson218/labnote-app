import { Printer } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { useTranslation } from '@/features/language/hooks/use-translation'

function handlePrintClick() {
	window.print()
}

/** Opens the browser print dialog; "Save as PDF" there makes the PDF. */
export function PrintButton() {
	const { text } = useTranslation()
	return (
		<Button onClick={handlePrintClick} className="no-print">
			<Printer /> {text.report.print}
		</Button>
	)
}
