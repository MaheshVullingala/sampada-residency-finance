import { cookies } from 'next/headers'
import crypto from 'crypto'

// Session tokens are "<kind>:<value>.<hmac>". The kind is part of the signed
// payload, so a resident token can never be replayed as an admin token.
type TokenKind = 'admin' | 'resident'

export const ADMIN_COOKIE = 'assoc_admin'
export const RESIDENT_COOKIE = 'resident_session'

function secret() {
  const value = process.env.SESSION_SECRET
  if (value && value.length >= 16) return value
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET must be set (16+ characters) in production')
  }
  return 'dev-only-secret-not-for-production'
}

function hmac(payload: string) {
  return crypto.createHmac('sha256', secret()).update(payload).digest('hex')
}

export function signToken(kind: TokenKind, value: string) {
  const payload = `${kind}:${value}`
  return `${payload}.${hmac(payload)}`
}

/** Returns the signed value when the token is valid for this kind, else null. */
export function verifyToken(token: string | undefined, kind: TokenKind): string | null {
  if (!token) return null
  const dot = token.lastIndexOf('.')
  if (dot <= 0) return null
  const payload = token.slice(0, dot)
  const sig = token.slice(dot + 1)
  const expected = hmac(payload)
  const a = Buffer.from(sig)
  const b = Buffer.from(expected)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
  const prefix = `${kind}:`
  if (!payload.startsWith(prefix)) return null
  return payload.slice(prefix.length) || null
}

export function residentFlat(token?: string) {
  return verifyToken(token, 'resident')
}

export async function isAdmin() {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value
  return verifyToken(token, 'admin') === 'admin'
}

export async function setAdminCookie() {
  ;(await cookies()).set(ADMIN_COOKIE, signToken('admin', 'admin'), {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 8,
  })
}

export async function clearAdminCookie() {
  ;(await cookies()).delete(ADMIN_COOKIE)
}
