import { QueryClient } from '@tanstack/react-query'

const THIRTY_SECONDS = 30_000

/** A new client per request on the server, one for the whole session in the browser. */
export function createQueryClient() {
	return new QueryClient({
		defaultOptions: {
			queries: { staleTime: THIRTY_SECONDS, retry: false },
		},
	})
}
