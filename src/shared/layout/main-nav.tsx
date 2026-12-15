import { Link } from '@tanstack/react-router'
import { useTranslation } from '@/features/language/hooks/use-translation'

const navigation = [
	{ to: '/', key: 'overview' },
	{ to: '/results', key: 'results' },
	{ to: '/trends', key: 'trends' },
	{ to: '/visits', key: 'visits' },
	{ to: '/report', key: 'report' },
	{ to: '/import', key: 'import' },
	{ to: '/catalog', key: 'catalog' },
] as const

export function MainNav() {
	const { text } = useTranslation()
	return (
		<nav aria-label={text.nav.label}>
			<ul className="flex flex-wrap gap-1">
				{navigation.map(({ to, key }) => (
					<li key={to}>
						<Link to={to} className="nav-link" activeOptions={{ exact: to === '/' }}>
							{text.nav[key]}
						</Link>
					</li>
				))}
			</ul>
		</nav>
	)
}
