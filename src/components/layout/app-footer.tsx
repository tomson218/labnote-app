import { useI18n } from '@/features/i18n/hooks/use-i18n'

export function AppFooter() {
	const { t } = useI18n()
	return <footer className="app-footer">{t.app.footer}</footer>
}
