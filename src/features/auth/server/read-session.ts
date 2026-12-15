// Server only: reads the Better Auth session from the current request cookies.
import { getRequestHeaders } from '@tanstack/react-start/server'
import { auth } from '@/features/auth/lib/auth'
import type { SessionUser } from '@/features/auth/types/auth-types'

export async function readSessionUser(): Promise<SessionUser | null> {
	const session = await auth.api.getSession({ headers: getRequestHeaders() })
	if (!session) return null
	const { id, name, email, image } = session.user
	return { id, name, email, image: image ?? null }
}
