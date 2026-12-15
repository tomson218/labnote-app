import { useRouter } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/features/i18n/hooks/use-i18n'
import { LOCALES, localeNames } from '@/features/i18n/lib/locales'
import { saveLocale } from '@/features/i18n/server/locale-functions'
import type { Locale } from '@/features/i18n/types/i18n-types'

export function LocaleSwitcher() {
	const router = useRouter()
	const { locale: currentLocale, t } = useI18n()

	async function changeLocale(locale: Locale) {
		try {
			await saveLocale({ data: locale })
			// Root `beforeLoad` reads the cookie again and the whole page switches language.
			await router.invalidate()
		} catch {
			// Keeps the current language when the cookie could not be saved.
		}
	}

	return (
		<nav aria-label={t.language.label} className="flex gap-1">
			{LOCALES.map((locale) => (
				<Button
					key={locale}
					variant="ghost"
					size="sm"
					lang={locale}
					aria-label={localeNames[locale]}
					aria-pressed={locale === currentLocale}
					className="locale-button"
					onClick={() => changeLocale(locale)}
				>
					{locale}
				</Button>
			))}
		</nav>
	)
}
