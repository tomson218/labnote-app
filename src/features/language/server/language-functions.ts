import { createServerFn } from '@tanstack/react-start'
import { getCookie, getRequestHeader, setCookie } from '@tanstack/react-start/server'
import { z } from 'zod'
import { LANGUAGES, LANGUAGE_COOKIE, chooseLanguage } from '@/features/language/lib/languages'

const ONE_YEAR_IN_SECONDS = 60 * 60 * 24 * 365

export const fetchLanguage = createServerFn({ method: 'GET' }).handler(() =>
	chooseLanguage({ cookie: getCookie(LANGUAGE_COOKIE), acceptLanguage: getRequestHeader('accept-language') }),
)

export const saveLanguage = createServerFn({ method: 'POST' })
	.validator(z.enum(LANGUAGES))
	.handler(({ data: language }) => {
		setCookie(LANGUAGE_COOKIE, language, { path: '/', maxAge: ONE_YEAR_IN_SECONDS, sameSite: 'lax' })
		return language
	})
