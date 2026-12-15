import { Link } from '@tanstack/react-router'
import { Button } from '@/shared/ui/button'
import { useTranslation } from '@/features/language/hooks/use-translation'

export function BackHomeButton() {
	const { text } = useTranslation()
	return (
		<Button asChild variant="outline">
			<Link to="/">{text.common.backHome}</Link>
		</Button>
	)
}
