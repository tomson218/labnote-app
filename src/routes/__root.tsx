import { HeadContent, Outlet, Scripts, createRootRouteWithContext } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { AppFooter } from '@/shared/layout/app-footer'
import { AppHeader } from '@/shared/layout/app-header'
import { fetchSessionUser } from '@/features/auth/server/session-functions'
import { TranslationProvider } from '@/features/language/components/translation-provider'
import { fetchLanguage } from '@/features/language/server/language-functions'
import type { RouterContext } from '@/shared/lib/router-context'
import appCss from '@/styles/app.css?url'

type RootDocumentProps = { children: ReactNode }

async function loadRootContext() {
	const [user, language] = await Promise.all([fetchSessionUser(), fetchLanguage()])
	return { user, language }
}

export const Route = createRootRouteWithContext<RouterContext>()({
	head: () => ({
		meta: [
			{ charSet: 'utf-8' },
			{ name: 'viewport', content: 'width=device-width, initial-scale=1' },
			{ name: 'theme-color', content: '#0d0d12' },
			{ title: 'Labnote' },
		],
		links: [{ rel: 'stylesheet', href: appCss }],
	}),
	beforeLoad: loadRootContext,
	shellComponent: RootDocument,
	component: RootLayout,
})

function RootDocument({ children }: RootDocumentProps) {
	const { language } = Route.useRouteContext()
	return (
		<html lang={language} className="dark">
			<head>
				<HeadContent />
			</head>
			<body>
				<TranslationProvider language={language}>{children}</TranslationProvider>
				<Scripts />
			</body>
		</html>
	)
}

function RootLayout() {
	const { user } = Route.useRouteContext()
	return (
		<div className="app-shell">
			<AppHeader user={user} />
			<main className="flex-1">
				<Outlet />
			</main>
			<AppFooter />
		</div>
	)
}
