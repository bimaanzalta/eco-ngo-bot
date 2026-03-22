import { verifyToken } from '../utils/auth'

const PUBLIC_ROUTES = ['/api/auth/login', '/api/auth/logout', '/api/public/']

export default defineEventHandler(async (event) => {
  const url = getRequestURL(event)
  if (!url.pathname.startsWith('/api/')) return
  if (PUBLIC_ROUTES.some((r) => url.pathname.startsWith(r))) return

  const token = getCookie(event, 'auth_token')
  if (!token) throw createError({ statusCode: 401, message: 'Unauthorized' })

  try {
    event.context.user = await verifyToken(token)
  } catch {
    throw createError({ statusCode: 401, message: 'Token tidak valid atau kadaluarsa' })
  }
})
