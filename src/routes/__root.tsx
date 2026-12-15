import { HeadContent, Outlet, Scripts, createRootRouteWithContext } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { AppFooter } from '@/components/layout/app-footer'
import { AppHeader } from '@/components/layout/app-header'
import { fetchSessionUser } from '@/features/auth/server/session-functions'
import { I18nProvider } from '@/features/i18n/components/i18n-provider'
import { fetchLocale } from '@/features/i18n/server/locale-functions'
import type { RouterContext } from '@/lib/router-context'
import appCss from '@/styles/app.css?url'

type RootDocumentProps = { children: ReactNode }

async function loadRootContext() {
	const [user, locale] = await Promise.all([fetchSessionUser(), fetchLocale()])
	return { user, locale }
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
	const { locale } = Route.useRouteContext()
	return (
		<html lang={locale} className="dark">
			<head>
				<HeadContent />
			</head>
			<body>
				<I18nProvider locale={locale}>{children}</I18nProvider>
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
