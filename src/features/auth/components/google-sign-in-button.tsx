import { useState } from 'react'
import { Button } from '@/shared/ui/button'
import { authClient } from '@/features/auth/lib/auth-client'
import { useTranslation } from '@/features/language/hooks/use-translation'

type GoogleSignInButtonProps = { redirectTo: string }

export function GoogleSignInButton({ redirectTo }: GoogleSignInButtonProps) {
	const { text } = useTranslation()
	const [isRedirecting, setIsRedirecting] = useState(false)

	async function handleGoogleSignInClick() {
		setIsRedirecting(true)
		try {
			// Leaves the page: Google signs the user in and sends them back to /api/auth/callback/google.
			await authClient.signIn.social({ provider: 'google', callbackURL: redirectTo })
		} catch {
			setIsRedirecting(false)
		}
	}

	return (
		<Button type="button" variant="outline" size="lg" onClick={handleGoogleSignInClick} disabled={isRedirecting}>
			{text.auth.google}
		</Button>
	)
}
