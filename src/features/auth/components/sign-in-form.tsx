import { useRouter } from '@tanstack/react-router'
import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authClient } from '@/features/auth/lib/auth-client'
import { readSignInForm } from '@/features/auth/lib/credentials-form'
import { signInSchema, type SignInValues } from '@/features/auth/schemas/credentials-schema'
import { useI18n } from '@/features/i18n/hooks/use-i18n'
import { errorText } from '@/features/i18n/lib/error-text'
import { firstIssueMessage } from '@/lib/validation'

type SignInFormProps = { redirectTo: string }

export function SignInForm({ redirectTo }: SignInFormProps) {
	const router = useRouter()
	const { t } = useI18n()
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
				<Label htmlFor="email">{t.auth.email}</Label>
				<Input id="email" name="email" type="email" autoComplete="email" required />
			</p>
			<p className="field">
				<Label htmlFor="password">{t.auth.password}</Label>
				<Input id="password" name="password" type="password" autoComplete="current-password" required />
			</p>
			{errorCode && (
				<p role="alert" className="field-error">
					{errorText(t, errorCode)}
				</p>
			)}
			<Button type="submit" size="lg" disabled={isPending}>
				{isPending ? t.auth.signingIn : t.auth.signIn}
			</Button>
		</form>
	)
}
