import { Link, type ErrorComponentProps } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { EmptyState } from './empty-state'

const backHome = (
  <Button asChild variant="outline">
    <Link to="/">Back to overview</Link>
  </Button>
)

export function RouteNotFound() {
  return (
    <EmptyState
      title="Not found"
      description="This page or result does not exist."
      action={backHome}
    />
  )
}

export function RouteError({ error }: ErrorComponentProps) {
  const message = error instanceof Error ? error.message : 'Unexpected error.'
  return <EmptyState title="Something went wrong" description={message} action={backHome} />
}
