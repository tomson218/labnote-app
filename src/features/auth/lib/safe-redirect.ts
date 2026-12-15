/** Only allows paths inside this app, so a crafted `?redirect=` link cannot send users to another site. */
export function safeRedirect(path: string | undefined) {
	if (!path) return '/'
	const isInternalPath = path.startsWith('/') && !path.startsWith('//')
	if (!isInternalPath) return '/'
	return path
}
