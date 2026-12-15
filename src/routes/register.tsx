import { Link, createFileRoute, redirect } from '@tanstack/react-router'
import { AuthCard } from '@/features/auth/components/auth-card'
import { GoogleSignInButton } from '@/features/auth/components/google-sign-in-button'
import { SignUpForm } from '@/features/auth/components/sign-up-form'
import { fetchAuthOptions } from '@/features/auth/server/session-functions'
import { useTranslation } from '@/features/language/hooks/use-translation'

export const Route = createFileRoute('/register')({
	beforeLoad: ({ context }) => {
		if (context.user) throw redirect({ to: '/' })
	},
	loader: () => fetchAuthOptions(),
	component: RegisterPage,
})

function RegisterPage() {
	const { googleEnabled } = Route.useLoaderData()
	const { text } = useTranslation()

	return (
		<AuthCard
			title={text.auth.registerTitle}
			description={text.auth.registerDescription}
			footer={
				<>
					{text.auth.alreadyRegistered} <Link to="/login">{text.auth.signIn}</Link>
				</>
			}
		>
			<SignUpForm />
			{googleEnabled && <GoogleSignInButton redirectTo="/" />}
		</AuthCard>
	)
}
