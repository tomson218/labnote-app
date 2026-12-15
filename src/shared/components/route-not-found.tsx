import { BackHomeButton } from '@/shared/components/back-home-button'
import { EmptyState } from '@/shared/components/empty-state'
import { useTranslation } from '@/features/language/hooks/use-translation'

export function RouteNotFound() {
	const { text } = useTranslation()
	return (
		<EmptyState
			title={text.common.notFoundTitle}
			description={text.common.notFoundDescription}
			action={<BackHomeButton />}
		/>
	)
}
