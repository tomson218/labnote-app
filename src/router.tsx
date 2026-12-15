import { createRouter } from '@tanstack/react-router'
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query'
import { RouteError } from '@/shared/components/route-error'
import { RouteNotFound } from '@/shared/components/route-not-found'
import { DEFAULT_LOCALE } from '@/features/i18n/lib/locales'
import { createQueryClient } from '@/shared/lib/query-client'
import { routeTree } from '@/routeTree.gen'

export function getRouter() {
	const queryClient = createQueryClient()
	const router = createRouter({
		routeTree,
		context: { queryClient, user: null, locale: DEFAULT_LOCALE },
		scrollRestoration: true,
		defaultPreload: 'intent',
		defaultErrorComponent: RouteError,
		defaultNotFoundComponent: RouteNotFound,
	})
	// Shares the query cache between server rendering and the browser and wraps the app in QueryClientProvider.
	setupRouterSsrQueryIntegration({ router, queryClient })
	return router
}
