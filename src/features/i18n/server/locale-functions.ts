import { createServerFn } from '@tanstack/react-start'
import { getCookie, getRequestHeader, setCookie } from '@tanstack/react-start/server'
import { z } from 'zod'
import { LOCALES, LOCALE_COOKIE, pickLocale } from '@/features/i18n/lib/locales'

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365

export const fetchLocale = createServerFn({ method: 'GET' }).handler(() =>
	pickLocale({ cookie: getCookie(LOCALE_COOKIE), acceptLanguage: getRequestHeader('accept-language') }),
)

export const saveLocale = createServerFn({ method: 'POST' })
	.validator(z.enum(LOCALES))
	.handler(({ data: locale }) => {
		setCookie(LOCALE_COOKIE, locale, { path: '/', maxAge: ONE_YEAR_IN_SECONDS, sameSite: 'lax' })
		return locale
	})
