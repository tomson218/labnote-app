import type { ErrorComponentProps } from '@tanstack/react-router'
import { BackHomeButton } from '@/components/back-home-button'
import { EmptyState } from '@/components/empty-state'

function errorMessage(error: unknown) {
	if (error instanceof Error) return error.message
	return 'Unexpected error.'
}

export function RouteError({ error }: ErrorComponentProps) {
	return <EmptyState title="Something went wrong" description={errorMessage(error)} action={<BackHomeButton />} />
}
