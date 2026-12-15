import { useRouter } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import { Label } from '@/shared/ui/label'
import { authClient } from '@/features/auth/lib/auth-client'
import { readSignInForm } from '@/features/auth/lib/credentials-form'
import { signInSchema, type SignInValues } from '@/features/auth/schemas/credentials-schema'
import { useTranslation } from '@/features/language/hooks/use-translation'
import { translateError } from '@/features/language/lib/translate-error'
import { firstIssueMessage } from '@/shared/lib/validation'

type SignInFormProps = { redirectTo: string }

export function SignInForm({ redirectTo }: SignInFormProps) {
	const router = useRouter()
	const { text } = useTranslation()
	const [errorCode, setErrorCode] = useState<string | null>(null)
	const [isPending, setIsPending] = useState(false)

	async function signIn(values: SignInValues) {
		setIsPending(true)
		try {
			const { error } = await authClient.signIn.email(values)
			if (error) throw error
			await router.invalidate()
			await router.navigate({ to: redirectTo })
		} catch {
			setErrorCode('signInFailed')
			setIsPending(false)
		}
	}

	async function handleSubmit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		const parsed = signInSchema.safeParse(readSignInForm(new FormData(event.currentTarget)))
		if (!parsed.success) {
			setErrorCode(firstIssueMessage(parsed.error))
			return
		}
		setErrorCode(null)
		await signIn(parsed.data)
	}

	return (
		<form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
			<p className="field">
				<Label htmlFor="email">{text.auth.email}</Label>
				<Input id="email" name="email" type="email" autoComplete="email" required />
			</p>
			<p className="field">
				<Label htmlFor="password">{text.auth.password}</Label>
				<Input id="password" name="password" type="password" autoComplete="current-password" required />
			</p>
			{errorCode && (
				<p role="alert" className="field-error">
					{translateError(text, errorCode)}
				</p>
			)}
			<Button type="submit" size="lg" disabled={isPending}>
				{isPending ? text.auth.signingIn : text.auth.signIn}
			</Button>
		</form>
	)
}
