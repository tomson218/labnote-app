import { Link } from '@tanstack/react-router'
import { useI18n } from '@/features/i18n/hooks/use-i18n'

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
	const { t } = useI18n()
	return (
		<nav aria-label={t.nav.label}>
			<ul className="flex flex-wrap gap-1">
				{navigation.map(({ to, key }) => (
					<li key={to}>
						<Link to={to} className="nav-link" activeOptions={{ exact: to === '/' }}>
							{t.nav[key]}
						</Link>
					</li>
				))}
			</ul>
		</nav>
	)
}
