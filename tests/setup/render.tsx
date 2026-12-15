import { QueryClientProvider } from '@tanstack/react-query'
import { createMemoryHistory, createRootRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { TranslationProvider } from '@/features/language/components/translation-provider'
import type { Language } from '@/features/language/types/language-types'
import { createQueryClient } from '@/shared/lib/query-client'

type RenderOptions = { language?: Language; path?: string }

/**
 * Renders a component the way the app does: inside a router (so `<Link>` and `useNavigate` work),
 * a query client (so mutation hooks work) and a translation provider.
 */
export async function renderWithProviders(ui: ReactNode, { language = 'en', path = '/' }: RenderOptions = {}) {
	const queryClient = createQueryClient()
	const rootRoute = createRootRoute({ component: () => ui })
	const router = createRouter({ routeTree: rootRoute, history: createMemoryHistory({ initialEntries: [path] }) })
	await router.load()

	const view = render(
		<QueryClientProvider client={queryClient}>
			<TranslationProvider language={language}>
				<RouterProvider router={router} />
			</TranslationProvider>
		</QueryClientProvider>,
	)
	return { ...view, router, queryClient }
}
