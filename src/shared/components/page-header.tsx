import type { ReactNode } from 'react'

type PageHeaderProps = {
	/** A short label above the title; leave it out where the title says enough. */
	eyebrow?: string
	title: string
	description?: string
	/** Facts that belong to the title (date, lab…), kept next to it before the actions on phones. */
	details?: ReactNode
	actions?: ReactNode
}

export function PageHeader({ eyebrow, title, description, details, actions }: PageHeaderProps) {
	return (
		<header className="page-header">
			<div className="flex flex-col gap-2">
				<hgroup className="flex flex-col gap-2">
					{eyebrow && <p className="eyebrow">{eyebrow}</p>}
					<h1 className="page-title">{title}</h1>
					{description && <p className="lede">{description}</p>}
				</hgroup>
				{details}
			</div>
			{actions && <div className="actions">{actions}</div>}
		</header>
	)
}
