// Google login is optional: it is switched on only when both secrets are present in the environment.

function readGoogleSecrets() {
	return {
		clientId: process.env.GOOGLE_CLIENT_ID ?? '',
		clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? '',
	}
}

export function isGoogleEnabled() {
	const { clientId, clientSecret } = readGoogleSecrets()
	return clientId.length > 0 && clientSecret.length > 0
}

export function googleProvider() {
	if (!isGoogleEnabled()) return {}
	return { google: readGoogleSecrets() }
}
