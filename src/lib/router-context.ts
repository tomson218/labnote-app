import type { QueryClient } from '@tanstack/react-query'

/** Everything route loaders and `beforeLoad` receive in `context`. */
export type RouterContext = {
	queryClient: QueryClient
}
