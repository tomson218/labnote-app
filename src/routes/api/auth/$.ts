import { createFileRoute } from '@tanstack/react-router'
import { auth } from '@/features/auth/lib/auth'

type HandlerArgs = { request: Request }

function handleAuthRequest({ request }: HandlerArgs) {
	return auth.handler(request)
}

/** Every Better Auth endpoint: sign-in, sign-up, Google callback, sign-out, /token, /jwks… */
export const Route = createFileRoute('/api/auth/$')({
	server: {
		handlers: {
			GET: handleAuthRequest,
			POST: handleAuthRequest,
		},
	},
})
