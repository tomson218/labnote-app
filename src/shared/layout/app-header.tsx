import { Link } from '@tanstack/react-router'
import { MainNav } from '@/shared/layout/main-nav'
import { UserMenu } from '@/features/auth/components/user-menu'
import type { SessionUser } from '@/features/auth/types/auth-types'
import { LanguageSwitcher } from '@/features/language/components/language-switcher'

type AppHeaderProps = { user: SessionUser | null }

export function AppHeader({ user }: AppHeaderProps) {
	return (
		<header className="app-header">
			<Link to="/" className="brand">
				labnote<span className="brand-dot">.</span>
			</Link>
			{user && <MainNav />}
			<LanguageSwitcher />
			{user && <UserMenu user={user} />}
		</header>
	)
}
