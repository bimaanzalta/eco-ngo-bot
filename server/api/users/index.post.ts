import prisma from '../../utils/prisma'
import { requireRole, hashPassword } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  requireRole(event, 'SUPER_ADMIN')

  const { name, email, password, role } = await readBody(event)

  if (!name || !email || !password || !role) {
    throw createError({ statusCode: 400, message: 'Semua field wajib diisi' })
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) throw createError({ statusCode: 409, message: 'Email sudah digunakan' })

  const hashed = await hashPassword(password)
  const user = await prisma.user.create({
    data: { name, email, password: hashed, role },
    select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
  })

  return user
})
