import prisma from '../../utils/prisma'
import { signToken, comparePassword } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  const { email, password } = await readBody(event)

  if (!email || !password) {
    throw createError({ statusCode: 400, message: 'Email dan password wajib diisi' })
  }

  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || !user.isActive) {
    throw createError({ statusCode: 401, message: 'Email atau password salah' })
  }

  const valid = await comparePassword(password, user.password)
  if (!valid) {
    throw createError({ statusCode: 401, message: 'Email atau password salah' })
  }

  const token = await signToken({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role as any,
  })

  setCookie(event, 'auth_token', token, {
    httpOnly: true,
    sameSite: 'strict',
    maxAge: 60 * 60 * 24 * 7, // 7 days
    path: '/',
  })

  return { id: user.id, name: user.name, email: user.email, role: user.role }
})
