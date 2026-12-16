import { Link, useRouterState } from '@tanstack/react-router'
import { useState, type KeyboardEvent } from 'react'
import { MainNav } from '@/shared/layout/main-nav'
import { MenuToggle } from '@/shared/layout/menu-toggle'
import { UserMenu } from '@/features/auth/components/user-menu'
import type { SessionUser } from '@/features/auth/types/auth-types'
import { LanguageSwitcher } from '@/features/language/components/language-switcher'

type AppHeaderProps = { user: SessionUser | null }

const MENU_ID = 'header-menu'

export function AppHeader({ user }: AppHeaderProps) {
	const pathname = useRouterState({ select: ({ location }) => location.pathname })
	// The page the menu was opened on: going to another page closes it without an effect.
	const [openedOn, setOpenedOn] = useState<string | null>(null)
	const isMenuOpen = openedOn === pathname

	function handleMenuToggleClick() {
		setOpenedOn(isMenuOpen ? null : pathname)
	}

	function handleHeaderKeyDown({ key }: KeyboardEvent) {
		if (key === 'Escape') setOpenedOn(null)
	}

	return (
		<header className="app-header" onKeyDown={handleHeaderKeyDown}>
			<Link to="/" className="brand">
				labnote<span className="brand-dot">.</span>
			</Link>
			{user && <MenuToggle isOpen={isMenuOpen} controls={MENU_ID} onToggle={handleMenuToggleClick} />}
			{user ? (
				<div id={MENU_ID} className="header-menu" data-open={isMenuOpen}>
					<MainNav />
					<LanguageSwitcher />
					<UserMenu user={user} />
				</div>
			) : (
				<LanguageSwitcher />
			)}
		</header>
	)
}
