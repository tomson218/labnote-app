// Browser-side Better Auth client. It talks to /api/auth/* on the same origin.
import { jwtClient } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient({
	plugins: [jwtClient()],
})
