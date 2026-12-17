import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { FormError } from '@/shared/components/form-error'
import { authClient } from '@/features/auth/lib/auth-client'
import { signUpSchema, type SignUpValues } from '@/features/auth/schemas/credentials-schema'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { InteractiveFieldset } from '@/shared/components/interactive-fieldset'

const emptySignUp: SignUpValues = { name: '', email: '', password: '' }

export function SignUpForm() {
	const router = useRouter()
	const { text } = useTranslation()
	const {
		register,
		handleSubmit,
		setError,
		formState: { errors, isSubmitting },
	} = useForm({ resolver: zodResolver(signUpSchema), defaultValues: emptySignUp })

	async function handleSignUpSubmit(values: SignUpValues) {
		try {
			// Better Auth hashes the password (scrypt) on the server and signs the new user in.
			const { error } = await authClient.signUp.email(values)
			if (error) throw error
			await router.invalidate()
			await router.navigate({ to: '/' })
		} catch {
			setError('root', { message: 'signUpFailed' })
		}
	}

	return (
		<form className="flex flex-col gap-5" onSubmit={handleSubmit(handleSignUpSubmit)} noValidate>
			<InteractiveFieldset>
				<p className="field">
					<Label htmlFor="name">{text.auth.name}</Label>
					<Input id="name" autoComplete="name" aria-invalid={Boolean(errors.name)} {...register('name')} />
					<FormError code={errors.name?.message} />
				</p>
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
						autoComplete="new-password"
						aria-invalid={Boolean(errors.password)}
						{...register('password')}
					/>
					<small className="field-hint">{text.auth.passwordHint}</small>
					<FormError code={errors.password?.message} />
				</p>
				<FormError code={errors.root?.message} />
				<Button type="submit" size="lg" disabled={isSubmitting}>
					{isSubmitting ? text.auth.signingUp : text.auth.signUp}
				</Button>
			</InteractiveFieldset>
		</form>
	)
}
