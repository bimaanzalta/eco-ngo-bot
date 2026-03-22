import { startAccount, setMessageHandler } from '../services/whatsapp.service'
import { processIncomingMessage } from '../services/donation.service'
import prisma from '../utils/prisma'
import { resolve } from 'path'

export default defineNitroPlugin(async () => {
  console.log('[Plugin] Initializing WhatsApp multi-account manager...')

  // Route all incoming messages to donation handler
  setMessageHandler(async (accountId, phone, message, mediaData) => {
    await processIncomingMessage(accountId, phone, message, mediaData)
  })

  // Load all active accounts from DB and start them
  const accounts = await prisma.whatsAppAccount.findMany({
    where: { isActive: true },
  })

  if (accounts.length === 0) {
    console.log('[Plugin] No WhatsApp accounts configured. Add one from the dashboard.')
    return
  }

  console.log(`[Plugin] Starting ${accounts.length} WhatsApp account(s)...`)

  for (const account of accounts) {
    const sessionDir = resolve(account.sessionDir)
    startAccount(account.id, sessionDir, account.name).catch((err) => {
      console.error(`[Plugin] Failed to start account #${account.id}:`, err)
    })
  }
})
