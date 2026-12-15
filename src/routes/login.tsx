import { Link, createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'
import { AuthCard } from '@/features/auth/components/auth-card'
import { GoogleSignInButton } from '@/features/auth/components/google-sign-in-button'
import { SignInForm } from '@/features/auth/components/sign-in-form'
import { safeRedirect } from '@/features/auth/lib/safe-redirect'
import { fetchAuthOptions } from '@/features/auth/server/session-functions'
import { useTranslation } from '@/features/language/hooks/use-translation'

export const Route = createFileRoute('/login')({
	validateSearch: z.object({ redirect: z.string().optional().catch(undefined) }),
	beforeLoad: ({ context }) => {
		if (context.user) throw redirect({ to: '/' })
	},
	loader: () => fetchAuthOptions(),
	component: LoginPage,
})

function LoginPage() {
	const { googleEnabled } = Route.useLoaderData()
	const { redirect: redirectParam } = Route.useSearch()
	const redirectTo = safeRedirect(redirectParam)
	const { text } = useTranslation()

	return (
		<AuthCard
			title={text.auth.loginTitle}
			description={text.auth.loginDescription}
			footer={
				<>
					{text.auth.noAccount} <Link to="/register">{text.auth.createOne}</Link>
				</>
			}
		>
			<SignInForm redirectTo={redirectTo} />
			{googleEnabled && <GoogleSignInButton redirectTo={redirectTo} />}
		</AuthCard>
	)
}
