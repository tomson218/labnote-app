import { Link, createFileRoute, redirect } from '@tanstack/react-router'
import { AuthCard } from '@/features/auth/components/auth-card'
import { GoogleSignInButton } from '@/features/auth/components/google-sign-in-button'
import { SignUpForm } from '@/features/auth/components/sign-up-form'
import { fetchAuthOptions } from '@/features/auth/server/session-functions'
import { useI18n } from '@/features/i18n/hooks/use-i18n'

export const Route = createFileRoute('/register')({
	beforeLoad: ({ context }) => {
		if (context.user) throw redirect({ to: '/' })
	},
	loader: () => fetchAuthOptions(),
	component: RegisterPage,
})

function RegisterPage() {
	const { googleEnabled } = Route.useLoaderData()
	const { t } = useI18n()

	return (
		<AuthCard
			title={t.auth.registerTitle}
			description={t.auth.registerDescription}
			footer={
				<>
					{t.auth.alreadyRegistered} <Link to="/login">{t.auth.signIn}</Link>
				</>
			}
		>
			<SignUpForm />
			{googleEnabled && <GoogleSignInButton redirectTo="/" />}
		</AuthCard>
	)
}
