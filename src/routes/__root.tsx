import { HeadContent, Outlet, Scripts, createRootRouteWithContext } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { AppFooter } from '@/components/layout/app-footer'
import { AppHeader } from '@/components/layout/app-header'
import type { RouterContext } from '@/lib/router-context'
import appCss from '@/styles/app.css?url'

type RootDocumentProps = { children: ReactNode }

export const Route = createRootRouteWithContext<RouterContext>()({
	head: () => ({
		meta: [
			{ charSet: 'utf-8' },
			{ name: 'viewport', content: 'width=device-width, initial-scale=1' },
			{ name: 'theme-color', content: '#0d0d12' },
			{ title: 'Labnote — your lab results' },
		],
		links: [{ rel: 'stylesheet', href: appCss }],
	}),
	shellComponent: RootDocument,
	component: RootLayout,
})

function RootDocument({ children }: RootDocumentProps) {
	return (
		<html lang="en" className="dark">
			<head>
				<HeadContent />
			</head>
			<body>
				{children}
				<Scripts />
			</body>
		</html>
	)
}

function RootLayout() {
	return (
		<div className="app-shell">
			<AppHeader />
			<main className="flex-1">
				<Outlet />
			</main>
			<AppFooter />
		</div>
	)
}
