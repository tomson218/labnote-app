import { createMiddleware } from '@tanstack/react-start'
import { readSessionUser } from '@/features/auth/server/read-session'

const UNAUTHORIZED = 'unauthorized'

/** Server-function middleware: stops anonymous calls and gives the handler the signed-in `userId`. */
export const authMiddleware = createMiddleware({ type: 'function' }).server(async ({ next }) => {
	const user = await readSessionUser()
	if (!user) throw new Error(UNAUTHORIZED)
	return next({ context: { userId: user.id } })
})
