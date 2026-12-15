import type { ReactNode } from 'react'

type AuthCardProps = {
	title: string
	description: string
	children: ReactNode
	footer: ReactNode
}

export function AuthCard({ title, description, children, footer }: AuthCardProps) {
	return (
		<section className="auth-card">
			<hgroup className="flex flex-col gap-2">
				<p className="eyebrow">labnote.</p>
				<h1 className="page-title">{title}</h1>
				<p className="lede">{description}</p>
			</hgroup>
			{children}
			<footer className="text-sm text-muted-foreground">{footer}</footer>
		</section>
	)
}
