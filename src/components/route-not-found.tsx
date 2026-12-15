import { BackHomeButton } from '@/components/back-home-button'
import { EmptyState } from '@/components/empty-state'

export function RouteNotFound() {
	return (
		<EmptyState title="Not found" description="This page or result does not exist." action={<BackHomeButton />} />
	)
}
