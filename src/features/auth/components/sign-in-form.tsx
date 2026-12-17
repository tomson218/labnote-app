import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { FormError } from '@/shared/components/form-error'
import { authClient } from '@/features/auth/lib/auth-client'
import { signInSchema, type SignInValues } from '@/features/auth/schemas/credentials-schema'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { InteractiveFieldset } from '@/shared/components/interactive-fieldset'

type SignInFormProps = { redirectTo: string }

const emptySignIn: SignInValues = { email: '', password: '' }

export function SignInForm({ redirectTo }: SignInFormProps) {
	const router = useRouter()
	const { text } = useTranslation()
	const {
		register,
		handleSubmit,
		setError,
		formState: { errors, isSubmitting },
	} = useForm({ resolver: zodResolver(signInSchema), defaultValues: emptySignIn })

	async function handleSignInSubmit(values: SignInValues) {
		try {
			const { error } = await authClient.signIn.email(values)
			if (error) throw error
			await router.invalidate()
			await router.navigate({ to: redirectTo })
		} catch {
			setError('root', { message: 'signInFailed' })
		}
	}

	return (
		<form className="flex flex-col gap-5" onSubmit={handleSubmit(handleSignInSubmit)} noValidate>
			<InteractiveFieldset>
				<p className="field">
					<Label htmlFor="email">{text.auth.email}</Label>
					<Input
						id="email"
						type="email"
						autoComplete="email"
						aria-invalid={Boolean(errors.email)}
						{...register('email')}
					/>
					<FormError code={errors.email?.message} />
				</p>
				<p className="field">
					<Label htmlFor="password">{text.auth.password}</Label>
					<Input
						id="password"
						type="password"
						autoComplete="current-password"
						aria-invalid={Boolean(errors.password)}
						{...register('password')}
					/>
					<FormError code={errors.password?.message} />
				</p>
				<FormError code={errors.root?.message} />
				<Button type="submit" size="lg" disabled={isSubmitting}>
					{isSubmitting ? text.auth.signingIn : text.auth.signIn}
				</Button>
			</InteractiveFieldset>
		</form>
	)
}
