import prisma from '../../../../utils/prisma'
import { stopAccount, startAccount } from '../../../../services/whatsapp.service'
import { resolve } from 'path'

export default defineEventHandler(async (event) => {
  const id = parseInt(getRouterParam(event, 'id') || '0')

  const account = await prisma.whatsAppAccount.findUnique({ where: { id } })
  if (!account) throw createError({ statusCode: 404, message: 'Account not found' })

  stopAccount(id)

  setTimeout(() => {
    startAccount(id, resolve(account.sessionDir), account.name).catch(console.error)
  }, 1000)

  return { success: true }
})
