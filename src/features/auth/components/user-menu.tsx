import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { LogOut } from 'lucide-react'
import { Button } from '@/shared/ui/button'
import { authClient } from '@/features/auth/lib/auth-client'
import type { SessionUser } from '@/features/auth/types/auth-types'
import { useTranslation } from '@/features/language/hooks/use-translation'

type UserMenuProps = { user: SessionUser }

export function UserMenu({ user }: UserMenuProps) {
	const router = useRouter()
	const queryClient = useQueryClient()
	const { text } = useTranslation()

	async function handleSignOutClick() {
		await authClient.signOut()
		// Forget the previous user's cached data before anyone else signs in.
		queryClient.clear()
		await router.invalidate()
		await router.navigate({ to: '/login' })
	}

	return (
		<section className="user-menu" aria-label={text.auth.account}>
			<span className="text-sm text-muted-foreground">{user.name}</span>
			<Button variant="ghost" size="sm" onClick={handleSignOutClick}>
				<LogOut /> {text.auth.signOut}
			</Button>
		</section>
	)
}
