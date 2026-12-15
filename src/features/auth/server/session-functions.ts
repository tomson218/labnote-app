import { createServerFn } from '@tanstack/react-start'
import { isGoogleEnabled } from '@/features/auth/lib/google-provider'
import { readSessionUser } from '@/features/auth/server/read-session'

export const fetchSessionUser = createServerFn({ method: 'GET' }).handler(() => readSessionUser())

export const fetchAuthOptions = createServerFn({ method: 'GET' }).handler(() => ({ googleEnabled: isGoogleEnabled() }))
