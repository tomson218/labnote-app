import type { ReactNode } from 'react'

type PageHeaderProps = {
	/** A short label above the title; leave it out where the title says enough. */
	eyebrow?: string
	title: string
	description?: string
	actions?: ReactNode
}

export function PageHeader({ eyebrow, title, description, actions }: PageHeaderProps) {
	return (
		<header className="page-header">
			<hgroup className="flex flex-col gap-2">
				{eyebrow && <p className="eyebrow">{eyebrow}</p>}
				<h1 className="page-title">{title}</h1>
				{description && <p className="lede">{description}</p>}
			</hgroup>
			{actions && <div className="actions">{actions}</div>}
		</header>
	)
}
