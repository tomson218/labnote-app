import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/features/i18n/hooks/use-i18n'

function printPage() {
	window.print()
}

/** Opens the browser print dialog; "Save as PDF" there makes the PDF. */
export function PrintButton() {
	const { t } = useI18n()
	return (
		<Button onClick={printPage} className="no-print">
			<Printer /> {t.report.print}
		</Button>
	)
}
