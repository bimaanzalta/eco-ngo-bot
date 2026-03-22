import prisma from '../../../utils/prisma'
import { stopAccount } from '../../../services/whatsapp.service'

export default defineEventHandler(async (event) => {
  const id = parseInt(getRouterParam(event, 'id') || '0')

  stopAccount(id)

  await prisma.whatsAppAccount.update({
    where: { id },
    data: { isActive: false },
  })

  return { success: true }
})
