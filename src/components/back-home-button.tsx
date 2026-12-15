import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/features/i18n/hooks/use-i18n'

export function BackHomeButton() {
	const { t } = useI18n()
	return (
		<Button asChild variant="outline">
			<Link to="/">{t.common.backHome}</Link>
		</Button>
	)
}
