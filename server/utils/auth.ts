import { SignJWT, jwtVerify } from 'jose'
import bcrypt from 'bcryptjs'
import type { H3Event } from 'h3'

export interface AuthUser {
  id: number
  email: string
  name: string
  role: 'SUPER_ADMIN' | 'ADMIN' | 'VERIFIER'
}

function getSecret() {
  const s = process.env.JWT_SECRET || 'change-this-secret-in-production'
  return new TextEncoder().encode(s)
}

export async function signToken(payload: AuthUser): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .setIssuedAt()
    .sign(getSecret())
}

export async function verifyToken(token: string): Promise<AuthUser> {
  const { payload } = await jwtVerify(token, getSecret())
  return payload as unknown as AuthUser
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export function getAuthUser(event: H3Event): AuthUser | null {
  return (event.context.user as AuthUser) || null
}

export function requireAuth(event: H3Event): AuthUser {
  const user = getAuthUser(event)
  if (!user) throw createError({ statusCode: 401, message: 'Unauthorized' })
  return user
}

export function requireRole(event: H3Event, ...roles: AuthUser['role'][]): AuthUser {
  const user = requireAuth(event)
  if (!roles.includes(user.role)) {
    throw createError({ statusCode: 403, message: 'Forbidden' })
  }
  return user
}
