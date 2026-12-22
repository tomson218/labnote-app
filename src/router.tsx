import { createRouter } from '@tanstack/react-router'
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query'
import { RouteError } from '@/shared/components/route-error'
import { RouteNotFound } from '@/shared/components/route-not-found'
import { RoutePending } from '@/shared/components/route-pending'
import { DEFAULT_LANGUAGE } from '@/features/language/lib/languages'
import { createQueryClient } from '@/shared/lib/query-client'
import { routeTree } from '@/routeTree.gen'

export function getRouter() {
	const queryClient = createQueryClient()
	const router = createRouter({
		routeTree,
		context: { queryClient, user: null, language: DEFAULT_LANGUAGE },
		scrollRestoration: true,
		defaultPreload: 'intent',
		defaultErrorComponent: RouteError,
		defaultNotFoundComponent: RouteNotFound,
		defaultPendingComponent: RoutePending,
	})
	// Shares the query cache between server rendering and the browser and wraps the app in QueryClientProvider.
	setupRouterSsrQueryIntegration({ router, queryClient })
	return router
}
