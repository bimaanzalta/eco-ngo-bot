import prisma from '../../../utils/prisma'
import { startAccount } from '../../../services/whatsapp.service'
import { resolve } from 'path'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { name, campaignIds } = body

  if (!name?.trim()) {
    throw createError({ statusCode: 400, message: 'Name is required' })
  }

  // Generate unique session dir from name
  const slug = name.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-')
  const sessionDir = `./whatsapp-session/${slug}-${Date.now()}`

  const account = await prisma.whatsAppAccount.create({
    data: {
      name: name.trim(),
      sessionDir,
      isActive: true,
      campaignIds: Array.isArray(campaignIds) && campaignIds.length > 0
        ? campaignIds.join(',')
        : null,
    },
  })

  // Start immediately
  startAccount(account.id, resolve(sessionDir), account.name).catch((err) => {
    console.error(`[API] Failed to start new account #${account.id}:`, err)
  })

  return { success: true, account }
})
