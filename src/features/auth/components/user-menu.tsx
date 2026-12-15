import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { LogOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { authClient } from '@/features/auth/lib/auth-client'
import type { SessionUser } from '@/features/auth/types/auth-types'

type UserMenuProps = { user: SessionUser }

export function UserMenu({ user }: UserMenuProps) {
	const router = useRouter()
	const queryClient = useQueryClient()

	async function handleSignOut() {
		await authClient.signOut()
		// Forget the previous user's cached data before anyone else signs in.
		queryClient.clear()
		await router.invalidate()
		await router.navigate({ to: '/login' })
	}

	return (
		<section className="flex items-center gap-3" aria-label="Account">
			<span className="text-sm text-muted-foreground">{user.name}</span>
			<Button variant="ghost" size="sm" onClick={handleSignOut}>
				<LogOut /> Sign out
			</Button>
		</section>
	)
}
