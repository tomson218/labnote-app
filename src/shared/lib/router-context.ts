import type { QueryClient } from '@tanstack/react-query'
import type { SessionUser } from '@/features/auth/types/auth-types'
import type { Language } from '@/features/language/types/language-types'

/** Everything route loaders and `beforeLoad` receive in `context`. */
export type RouterContext = {
	queryClient: QueryClient
	/** Filled by the root route's `beforeLoad` on every navigation. */
	user: SessionUser | null
	/** Filled by the root route's `beforeLoad` from the language cookie or the browser. */
	language: Language
}
