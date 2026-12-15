function readField(form: FormData, name: string) {
	return String(form.get(name) ?? '')
}

export function readSignInForm(form: FormData) {
	return { email: readField(form, 'email'), password: readField(form, 'password') }
}

export function readSignUpForm(form: FormData) {
	return { ...readSignInForm(form), name: readField(form, 'name') }
}
