import { Link } from '@tanstack/react-router'
import { MainNav } from '@/components/layout/main-nav'
import { UserMenu } from '@/features/auth/components/user-menu'
import type { SessionUser } from '@/features/auth/types/auth-types'

type AppHeaderProps = { user: SessionUser | null }

export function AppHeader({ user }: AppHeaderProps) {
	return (
		<header className="app-header">
			<Link to="/" className="brand">
				labnote<span className="brand-dot">.</span>
			</Link>
			{user && <MainNav />}
			{user && <UserMenu user={user} />}
		</header>
	)
}
