import prisma from '../../utils/prisma'
import { requireRole, hashPassword } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  requireRole(event, 'SUPER_ADMIN')

  const id = parseInt(getRouterParam(event, 'id') || '0')
  const { name, email, password, role, isActive } = await readBody(event)

  const data: any = {}
  if (name !== undefined) data.name = name
  if (email !== undefined) data.email = email
  if (role !== undefined) data.role = role
  if (isActive !== undefined) data.isActive = isActive
  if (password) data.password = await hashPassword(password)

  const user = await prisma.user.update({
    where: { id },
    data,
    select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true },
  })

  return user
})
