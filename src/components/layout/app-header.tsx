import { Link } from '@tanstack/react-router'
import { MainNav } from '@/components/layout/main-nav'

export function AppHeader() {
	return (
		<header className="app-header">
			<Link to="/" className="brand">
				labnote<span className="brand-dot">.</span>
			</Link>
			<MainNav />
		</header>
	)
}
