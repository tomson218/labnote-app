import { Link } from '@tanstack/react-router'

const navigation = [
	{ to: '/', label: 'Overview' },
	{ to: '/results', label: 'Results' },
	{ to: '/import', label: 'Import' },
	{ to: '/catalog', label: 'Catalogue' },
] as const

export function MainNav() {
	return (
		<nav aria-label="Main">
			<ul className="flex flex-wrap gap-1">
				{navigation.map(({ to, label }) => (
					<li key={to}>
						<Link to={to} className="nav-link" activeOptions={{ exact: to === '/' }}>
							{label}
						</Link>
					</li>
				))}
			</ul>
		</nav>
	)
}
