import type { ErrorComponentProps } from '@tanstack/react-router'
import { BackHomeButton } from '@/shared/components/back-home-button'
import { EmptyState } from '@/shared/components/empty-state'
import { useTranslation } from '@/features/language/hooks/use-translation'

function errorMessage(error: unknown, fallback: string) {
	if (error instanceof Error) return error.message
	return fallback
}

export function RouteError({ error }: ErrorComponentProps) {
	const { text } = useTranslation()
	return (
		<EmptyState
			title={text.common.errorTitle}
			description={errorMessage(error, text.errors.unexpected)}
			action={<BackHomeButton />}
		/>
	)
}
