const LOOPBACK_HOSTS = ['localhost', '127.0.0.1']

/**
 * The app's own origin, plus its loopback twin: `localhost` and `127.0.0.1` are the same machine,
 * but Better Auth's CSRF check compares origins as text and would refuse sign-up from the other one.
 * Any other site stays blocked.
 */
export function trustedOriginsFor(baseUrl: string | undefined) {
	if (!baseUrl) return []
	const url = new URL(baseUrl)
	if (!LOOPBACK_HOSTS.includes(url.hostname)) return [url.origin]
	return LOOPBACK_HOSTS.map((hostname) => {
		const loopback = new URL(url.origin)
		loopback.hostname = hostname
		return loopback.origin
	})
}
