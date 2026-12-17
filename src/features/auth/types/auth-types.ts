import type { User } from '@prisma/client'

/** The part of the signed-in user the UI is allowed to see. */
export type SessionUser = Pick<User, 'id' | 'name' | 'email' | 'image'>
