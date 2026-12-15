import { BackHomeButton } from '@/shared/components/back-home-button'
import { EmptyState } from '@/shared/components/empty-state'
import { useI18n } from '@/features/i18n/hooks/use-i18n'

export function RouteNotFound() {
	const { t } = useI18n()
	return (
		<EmptyState
			title={t.common.notFoundTitle}
			description={t.common.notFoundDescription}
			action={<BackHomeButton />}
		/>
	)
}
