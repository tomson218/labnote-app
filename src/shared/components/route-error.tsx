import { useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { BackHomeButton } from '@/shared/components/back-home-button'
import { EmptyState } from '@/shared/components/empty-state'
import { Button } from '@/shared/ui/button'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { translateError } from '@/features/language/lib/translate-error'

/** Server functions throw short codes (`invalidId`); anything else is not shown to the user as is. */
function errorCodeOf(error: unknown) {
	if (error instanceof Error) return error.message
	return 'unexpected'
}

export function RouteError({ error, reset }: ErrorComponentProps) {
	const { text } = useTranslation()
	const router = useRouter()

	async function handleRetryClick() {
		reset()
		await router.invalidate()
	}

	return (
		<EmptyState
			title={text.common.errorTitle}
			description={translateError(text, errorCodeOf(error))}
			action={
				<div className="actions justify-center">
					<Button onClick={handleRetryClick}>{text.common.retry}</Button>
					<BackHomeButton />
				</div>
			}
		/>
	)
}
