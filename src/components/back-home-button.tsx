import { Link } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'

export function BackHomeButton() {
	return (
		<Button asChild variant="outline">
			<Link to="/">Back to overview</Link>
		</Button>
	)
}
