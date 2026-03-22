import prisma from '../../utils/prisma'
import { requireRole, getAuthUser } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  requireRole(event, 'SUPER_ADMIN')

  const id = parseInt(getRouterParam(event, 'id') || '0')
  const me = getAuthUser(event)

  if (me?.id === id) {
    throw createError({ statusCode: 400, message: 'Tidak bisa menghapus akun sendiri' })
  }

  await prisma.user.delete({ where: { id } })
  return { success: true }
})
