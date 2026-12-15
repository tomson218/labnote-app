const authErrorMessages: Record<string, string> = {
	invalidEmail: 'Enter a valid e-mail address.',
	passwordTooShort: 'The password needs at least 8 characters.',
	nameRequired: 'Enter your name.',
	signInFailed: 'Wrong e-mail or password.',
	signUpFailed: 'Could not create the account. Maybe this e-mail is already registered?',
}

export function authErrorMessage(code: string | null) {
	if (!code) return null
	return authErrorMessages[code] ?? code
}
