import type { Account, User } from '@prisma/client'
import { z } from 'zod'

const MIN_PASSWORD_LENGTH = 8

export const signInSchema = z.object({
	email: z.email('invalidEmail'),
	password: z.string().min(MIN_PASSWORD_LENGTH, 'passwordTooShort'),
})

export const signUpSchema = signInSchema.extend({
	name: z.string().trim().min(1, 'nameRequired').max(80),
})

export type SignInValues = Pick<User, 'email'> & { password: NonNullable<Account['password']> }

export type SignUpValues = SignInValues & Pick<User, 'name'>
