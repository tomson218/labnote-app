import { useTranslation } from '@/features/language/hooks/use-translation'

export function AppFooter() {
	const { text } = useTranslation()
	return <footer className="app-footer">{text.app.footer}</footer>
}
