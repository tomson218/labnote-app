import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@tests/setup/render'
import { AuthCard } from '@/features/auth/components/auth-card'
import { GoogleSignInButton } from '@/features/auth/components/google-sign-in-button'
import { SignInForm } from '@/features/auth/components/sign-in-form'
import { SignUpForm } from '@/features/auth/components/sign-up-form'
import { safeRedirect } from '@/features/auth/lib/safe-redirect'
import { trustedOriginsFor } from '@/features/auth/lib/trusted-origins'

const { signInEmail, signInSocial, signUpEmail } = vi.hoisted(() => ({
	signInEmail: vi.fn(),
	signInSocial: vi.fn(),
	signUpEmail: vi.fn(),
}))
vi.mock('@/features/auth/lib/auth-client', () => ({
	authClient: { signIn: { email: signInEmail, social: signInSocial }, signUp: { email: signUpEmail } },
}))

function fillIn(label: string, value: string) {
	fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

describe('safeRedirect', () => {
	it('keeps paths inside the app', () => {
		expect(safeRedirect('/results?x=1')).toBe('/results?x=1')
	})

	it('falls back to the overview for missing or outside links', () => {
		expect(safeRedirect(undefined)).toBe('/')
		expect(safeRedirect('https://evil.example')).toBe('/')
		expect(safeRedirect('//evil.example')).toBe('/')
	})
})

describe('trustedOriginsFor', () => {
	it('accepts both localhost and 127.0.0.1 on the same port', () => {
		expect(trustedOriginsFor('http://localhost:3000')).toEqual(['http://localhost:3000', 'http://127.0.0.1:3000'])
		expect(trustedOriginsFor('http://127.0.0.1:3100')).toEqual(['http://localhost:3100', 'http://127.0.0.1:3100'])
	})

	it('trusts only the configured origin on a real domain', () => {
		expect(trustedOriginsFor('https://labnote.example.com/app')).toEqual(['https://labnote.example.com'])
	})

	it('trusts nothing extra without a base URL', () => {
		expect(trustedOriginsFor(undefined)).toEqual([])
	})
})

describe('<SignInForm />', () => {
	it('shows each field problem under its field before calling the server', async () => {
		await renderWithProviders(<SignInForm redirectTo="/" />)
		fillIn('E-mail', 'not-an-email')
		fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
		expect(await screen.findByText('Enter a valid e-mail address.')).toHaveRole('alert')
		expect(screen.getByText('The password needs at least 8 characters.')).toHaveRole('alert')
		expect(screen.getByLabelText('E-mail')).toHaveAttribute('aria-invalid', 'true')
		expect(signInEmail).not.toHaveBeenCalled()
	})

	it('signs in and goes to the page the user wanted', async () => {
		signInEmail.mockResolvedValueOnce({ error: null })
		const { router } = await renderWithProviders(<SignInForm redirectTo="/visits" />, { path: '/login' })
		fillIn('E-mail', 'ola@example.com')
		fillIn('Password', 'long-enough')
		fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

		await vi.waitFor(() => expect(router.state.location.pathname).toBe('/visits'))
		expect(signInEmail).toHaveBeenCalledWith({ email: 'ola@example.com', password: 'long-enough' })
	})

	it('says when the e-mail or password is wrong', async () => {
		signInEmail.mockResolvedValueOnce({ error: { status: 401 } })
		await renderWithProviders(<SignInForm redirectTo="/" />)
		fillIn('E-mail', 'ola@example.com')
		fillIn('Password', 'long-enough')
		fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
		expect(await screen.findByRole('alert')).toHaveTextContent('Wrong e-mail or password.')
	})
})

describe('<SignUpForm />', () => {
	it('asks for a name', async () => {
		await renderWithProviders(<SignUpForm />)
		fillIn('E-mail', 'ola@example.com')
		fillIn('Password', 'long-enough')
		fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
		expect(await screen.findByRole('alert')).toHaveTextContent('Enter your name.')
	})

	it('creates the account and opens the overview', async () => {
		signUpEmail.mockResolvedValueOnce({ error: null })
		const { router } = await renderWithProviders(<SignUpForm />, { path: '/register' })
		fillIn('Name', 'Ola')
		fillIn('E-mail', 'ola@example.com')
		fillIn('Password', 'long-enough')
		fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
		await vi.waitFor(() => expect(router.state.location.pathname).toBe('/'))
		expect(signUpEmail).toHaveBeenCalledWith({ name: 'Ola', email: 'ola@example.com', password: 'long-enough' })
	})

	it('says when the account could not be created', async () => {
		signUpEmail.mockRejectedValueOnce(new Error('taken'))
		await renderWithProviders(<SignUpForm />)
		fillIn('Name', 'Ola')
		fillIn('E-mail', 'ola@example.com')
		fillIn('Password', 'long-enough')
		fireEvent.click(screen.getByRole('button', { name: 'Create account' }))
		expect(await screen.findByRole('alert')).toHaveTextContent('Could not create the account.')
	})
})

describe('<GoogleSignInButton />', () => {
	it('starts the Google sign-in and comes back to the wanted page', async () => {
		signInSocial.mockRejectedValueOnce(new Error('popup closed'))
		await renderWithProviders(
			<AuthCard title="Welcome" description="Sign in" footer="Footer">
				<GoogleSignInButton redirectTo="/trends" />
			</AuthCard>,
		)
		const button = screen.getByRole('button', { name: 'Continue with Google' })
		fireEvent.click(button)
		expect(signInSocial).toHaveBeenCalledWith({ provider: 'google', callbackURL: '/trends' })
		await vi.waitFor(() => expect(button).toBeEnabled())
	})
})
