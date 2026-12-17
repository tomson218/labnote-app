import { useRouter } from '@tanstack/react-router'
import { Button } from '@/shared/ui/button'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { LANGUAGES, languageNames } from '@/features/language/lib/languages'
import { saveLanguage } from '@/features/language/server/language-functions'
import type { Language } from '@/features/language/types/language-types'

export function LanguageSwitcher() {
	const router = useRouter()
	const { language: currentLanguage, text } = useTranslation()

	async function handleLanguageClick(language: Language) {
		try {
			await saveLanguage({ data: language })
			// Root `beforeLoad` reads the cookie again and the whole page switches language.
			await router.invalidate()
		} catch {
			// Keeps the current language when the cookie could not be saved.
		}
	}

	return (
		<nav aria-label={text.language.label} className="flex gap-1">
			{LANGUAGES.map((language) => (
				<Button
					key={language}
					variant="ghost"
					size="sm"
					lang={language}
					aria-label={languageNames[language]}
					aria-pressed={language === currentLanguage}
					className="language-button"
					onClick={() => handleLanguageClick(language)}
				>
					{language}
				</Button>
			))}
		</nav>
	)
}
