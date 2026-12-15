import type { ReactNode } from 'react'

type EmptyStateProps = {
  title: string
  description: string
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <section className="empty-state">
      <h2 className="section-title">{title}</h2>
      <p className="lede">{description}</p>
      {action}
    </section>
  )
}
