import { Link, createFileRoute, redirect } from '@tanstack/react-router'
import { AuthCard } from '@/features/auth/components/auth-card'
import { GoogleSignInButton } from '@/features/auth/components/google-sign-in-button'
import { SignUpForm } from '@/features/auth/components/sign-up-form'
import { fetchAuthOptions } from '@/features/auth/server/session-functions'

export const Route = createFileRoute('/register')({
	beforeLoad: ({ context }) => {
		if (context.user) throw redirect({ to: '/' })
	},
	loader: () => fetchAuthOptions(),
	component: RegisterPage,
})

function RegisterPage() {
	const { googleEnabled } = Route.useLoaderData()

	return (
		<AuthCard
			title="Create your notebook"
			description="Your results stay in your own database."
			footer={
				<>
					Already registered? <Link to="/login">Sign in</Link>
				</>
			}
		>
			<SignUpForm />
			{googleEnabled && <GoogleSignInButton redirectTo="/" />}
		</AuthCard>
	)
}
