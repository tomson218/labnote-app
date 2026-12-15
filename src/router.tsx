import { createRouter } from '@tanstack/react-router'
import { RouteError } from '@/components/route-error'
import { RouteNotFound } from '@/components/route-not-found'
import { routeTree } from '@/routeTree.gen'

export function getRouter() {
	return createRouter({
		routeTree,
		scrollRestoration: true,
		defaultPreload: 'intent',
		defaultErrorComponent: RouteError,
		defaultNotFoundComponent: RouteNotFound,
	})
}
