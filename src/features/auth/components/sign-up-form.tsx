import { useRouter } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { authClient } from '@/features/auth/lib/auth-client'
import { readSignUpForm } from '@/features/auth/lib/credentials-form'
import { signUpSchema, type SignUpValues } from '@/features/auth/schemas/credentials-schema'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { translateError } from '@/features/language/lib/translate-error'
import { firstIssueMessage } from '@/shared/lib/validation'

export function SignUpForm() {
	const router = useRouter()
	const { text } = useTranslation()
	const [errorCode, setErrorCode] = useState<string | null>(null)
	const [isPending, setIsPending] = useState(false)

	async function signUp(values: SignUpValues) {
		setIsPending(true)
		try {
			// Better Auth hashes the password (scrypt) on the server and signs the new user in.
			const { error } = await authClient.signUp.email(values)
			if (error) throw error
			await router.invalidate()
			await router.navigate({ to: '/' })
		} catch {
			setErrorCode('signUpFailed')
			setIsPending(false)
		}
	}

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		const parsed = signUpSchema.safeParse(readSignUpForm(new FormData(event.currentTarget)))
		if (!parsed.success) {
			setErrorCode(firstIssueMessage(parsed.error))
			return
		}
		setErrorCode(null)
		await signUp(parsed.data)
	}

	return (
		<form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
			<p className="field">
				<Label htmlFor="name">{text.auth.name}</Label>
				<Input id="name" name="name" autoComplete="name" required />
			</p>
			<p className="field">
				<Label htmlFor="email">{text.auth.email}</Label>
				<Input id="email" name="email" type="email" autoComplete="email" required />
			</p>
			<p className="field">
				<Label htmlFor="password">{text.auth.password}</Label>
				<Input
					id="password"
					name="password"
					type="password"
					autoComplete="new-password"
					minLength={8}
					required
				/>
				<small className="field-hint">{text.auth.passwordHint}</small>
			</p>
			{errorCode && (
				<p role="alert" className="field-error">
					{translateError(text, errorCode)}
				</p>
			)}
			<Button type="submit" size="lg" disabled={isPending}>
				{isPending ? text.auth.signingUp : text.auth.signUp}
			</Button>
		</form>
	)
}
