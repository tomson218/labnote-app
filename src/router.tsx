import { createRouter } from '@tanstack/react-router'
import { RouteError, RouteNotFound } from './components/route-fallbacks'
import { routeTree } from './routeTree.gen'

export function getRouter() {
  return createRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: 'intent',
    defaultErrorComponent: RouteError,
    defaultNotFoundComponent: RouteNotFound,
  })
}
