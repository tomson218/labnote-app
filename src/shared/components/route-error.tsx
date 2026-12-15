import type { ErrorComponentProps } from '@tanstack/react-router'
import { BackHomeButton } from '@/shared/components/back-home-button'
import { EmptyState } from '@/shared/components/empty-state'
import { useI18n } from '@/features/i18n/hooks/use-i18n'

function errorMessage(error: unknown, fallback: string) {
	if (error instanceof Error) return error.message
	return fallback
}

export function RouteError({ error }: ErrorComponentProps) {
	const { t } = useI18n()
	return (
		<EmptyState
			title={t.common.errorTitle}
			description={errorMessage(error, t.errors.unexpected)}
			action={<BackHomeButton />}
		/>
	)
}
