import { useHydrated } from '@tanstack/react-router'
import type { ReactNode } from 'react'

type InteractiveFieldsetProps = { children: ReactNode }

/**
 * Keeps a form's controls disabled until React has hydrated the page. Before that the server HTML is
 * visible but not wired up, so a choice made in that moment would be lost.
 */
export function InteractiveFieldset({ children }: InteractiveFieldsetProps) {
	const isHydrated = useHydrated()
	return (
		<fieldset disabled={!isHydrated} className="contents">
			{children}
		</fieldset>
	)
}
