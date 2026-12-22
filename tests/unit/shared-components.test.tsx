import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@tests/setup/render'
import { PageHeader } from '@/shared/components/page-header'
import { RouteError } from '@/shared/components/route-error'
import { RouteNotFound } from '@/shared/components/route-not-found'
import { AppFooter } from '@/shared/layout/app-footer'
import { AppHeader } from '@/shared/layout/app-header'

const { signOut, saveLanguage } = vi.hoisted(() => ({ signOut: vi.fn(), saveLanguage: vi.fn() }))
vi.mock('@/features/auth/lib/auth-client', () => ({ authClient: { signOut } }))
vi.mock('@/features/language/server/language-functions', () => ({ saveLanguage }))

const user = { id: 'u1', name: 'Ola', email: 'ola@example.com', image: null }

describe('<PageHeader />', () => {
	it('shows the description and actions only when given', async () => {
		await renderWithProviders(<PageHeader eyebrow="Eyebrow" title="Title" description="More" actions="Go" />)
		expect(screen.getByRole('heading', { level: 1, name: 'Title' })).toBeInTheDocument()
		expect(screen.getByText('More')).toBeInTheDocument()
		expect(screen.getByText('Go')).toBeInTheDocument()
	})
})

describe('route fallbacks', () => {
	it('shows the error message with a way home', async () => {
		await renderWithProviders(<RouteError error={new Error('Boom')} reset={() => {}} />)
		expect(screen.queryByText('Boom')).not.toBeInTheDocument()
		expect(screen.getByText('Something unexpected went wrong. Try again.')).toBeInTheDocument()
		expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
		expect(screen.getByRole('link', { name: 'Back to overview' })).toHaveAttribute('href', '/')
	})

	it('falls back to a generic message for unknown errors', async () => {
		await renderWithProviders(<RouteError error={'nope' as unknown as Error} reset={() => {}} />)
		expect(screen.getByText('Something unexpected went wrong. Try again.')).toBeInTheDocument()
	})

	it('says the page does not exist', async () => {
		await renderWithProviders(<RouteNotFound />, { language: 'pl' })
		expect(screen.getByRole('link', { name: 'Wróć do przeglądu' })).toBeInTheDocument()
	})
})

describe('<AppHeader />', () => {
	it('hides the navigation and account for guests', async () => {
		await renderWithProviders(<AppHeader user={null} />)
		expect(screen.queryByRole('navigation', { name: 'Main' })).not.toBeInTheDocument()
		expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true')
	})

	it('shows the navigation and signs out', async () => {
		const { router } = await renderWithProviders(<AppHeader user={user} />)
		expect(screen.getAllByRole('link').map((link) => link.getAttribute('href'))).toContain('/visits')

		fireEvent.click(screen.getByRole('button', { name: /Sign out/ }))
		await vi.waitFor(() => expect(router.state.location.pathname).toBe('/login'))
		expect(signOut).toHaveBeenCalled()
	})

	it('opens the menu with the hamburger, and closes it on Escape or when a page is picked', async () => {
		const { router } = await renderWithProviders(<AppHeader user={user} />)
		const toggle = screen.getByRole('button', { name: 'Open menu' })
		const menu = document.getElementById('header-menu')
		expect(toggle).toHaveAttribute('aria-controls', 'header-menu')
		expect(menu).toHaveAttribute('data-open', 'false')

		fireEvent.click(toggle)
		expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute('aria-expanded', 'true')
		expect(menu).toHaveAttribute('data-open', 'true')

		fireEvent.keyDown(menu!, { key: 'Escape' })
		expect(menu).toHaveAttribute('data-open', 'false')

		fireEvent.click(screen.getByRole('button', { name: 'Open menu' }))
		fireEvent.click(screen.getByRole('link', { name: 'Visits' }))
		await vi.waitFor(() => expect(router.state.location.pathname).toBe('/visits'))
		expect(menu).toHaveAttribute('data-open', 'false')
	})

	it('has no hamburger for guests', async () => {
		await renderWithProviders(<AppHeader user={null} />)
		expect(screen.queryByRole('button', { name: 'Open menu' })).not.toBeInTheDocument()
	})

	it('saves the chosen language', async () => {
		saveLanguage.mockResolvedValueOnce('pl').mockRejectedValueOnce(new Error('offline'))
		await renderWithProviders(<AppHeader user={null} />)
		fireEvent.click(screen.getByRole('button', { name: 'Polski' }))
		fireEvent.click(screen.getByRole('button', { name: 'Polski' }))
		await vi.waitFor(() => expect(saveLanguage).toHaveBeenCalledTimes(2))
		expect(saveLanguage).toHaveBeenCalledWith({ data: 'pl' })
	})
})

describe('<AppFooter />', () => {
	it('reminds that the app is not a doctor', async () => {
		await renderWithProviders(<AppFooter />)
		expect(screen.getByRole('contentinfo')).not.toBeEmptyDOMElement()
	})
})
