import { Outlet, createFileRoute, redirect } from '@tanstack/react-router'

/** Layout for every page that needs a signed-in user. Anonymous visitors are sent to /login. */
export const Route = createFileRoute('/_authed')({
	beforeLoad: ({ context, location }) => {
		if (!context.user) throw redirect({ to: '/login', search: { redirect: location.href } })
		return { user: context.user }
	},
	component: Outlet,
})
