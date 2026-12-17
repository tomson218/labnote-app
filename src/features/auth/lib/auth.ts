// Better Auth server instance. Server only — never import it from a component.
import { betterAuth } from 'better-auth'
import { prismaAdapter } from 'better-auth/adapters/prisma'
import { jwt } from 'better-auth/plugins'
import { tanstackStartCookies } from 'better-auth/tanstack-start'
import { googleProvider } from '@/features/auth/lib/google-provider'
import { trustedOriginsFor } from '@/features/auth/lib/trusted-origins'
import { db } from '@/shared/lib/db'

const FIVE_MINUTES = 5 * 60

export const auth = betterAuth({
	baseURL: process.env.BETTER_AUTH_URL,
	secret: process.env.BETTER_AUTH_SECRET,
	trustedOrigins: trustedOriginsFor(process.env.BETTER_AUTH_URL),
	database: prismaAdapter(db, { provider: 'mongodb' }),
	// Passwords are hashed with scrypt by Better Auth before they reach the database.
	emailAndPassword: { enabled: true, minPasswordLength: 8 },
	socialProviders: googleProvider(),
	session: {
		// The session is cached in a signed JWT cookie, so most requests skip the database lookup.
		cookieCache: { enabled: true, maxAge: FIVE_MINUTES, strategy: 'jwt' },
	},
	plugins: [
		// Issues JWTs (GET /api/auth/token) and publishes public keys (GET /api/auth/jwks) for other services.
		jwt(),
		// Must be last: lets Better Auth set cookies from TanStack Start server functions.
		tanstackStartCookies(),
	],
})
