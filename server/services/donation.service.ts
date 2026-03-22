import prisma from '../utils/prisma'
import { generateAIResponse, buildDonationSystemPrompt } from './ai.service'
import { sendMessage } from './whatsapp.service'

interface SessionData {
  campaignIndex?: number | null
  amount?: number | null
  donorName?: string | null
}

function parseAIResponse(content: string): { cleanText: string; step?: string; data?: SessionData } {
  const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/)
  let step: string | undefined
  let data: SessionData | undefined
  let cleanText = content

  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[1])
      step = parsed.step
      data = parsed.data
      cleanText = content.replace(/```json[\s\S]*?```/g, '').trim()
    } catch {}
  }

  return { cleanText, step, data }
}

export async function processIncomingMessage(
  accountId: number,
  phone: string,
  text: string,
  mediaData?: string,
): Promise<void> {
  try {
    // Get or create donor
    let donor = await prisma.donor.findUnique({ where: { phone } })
    if (!donor) {
      donor = await prisma.donor.create({ data: { phone } })
    }

    // Get active session for this account+donor
    let session = await prisma.chatSession.findFirst({
      where: { donorId: donor.id, whatsappAccountId: accountId, isActive: true },
      include: {
        messages: { orderBy: { createdAt: 'asc' }, take: 20 },
      },
    })

    // Handle proof image on awaiting_proof step
    if (mediaData && session?.step === 'awaiting_proof') {
      await handleProofUpload(accountId, donor.id, phone, session, mediaData)
      return
    }

    // Get account's assigned campaigns (or all if none assigned)
    const account = await prisma.whatsAppAccount.findUnique({ where: { id: accountId } })
    let campaignFilter: any = { status: 'ACTIVE' }
    if (account?.campaignIds) {
      const ids = account.campaignIds.split(',').map(Number).filter(Boolean)
      if (ids.length > 0) campaignFilter.id = { in: ids }
    }

    const campaigns = await prisma.campaign.findMany({
      where: campaignFilter,
      orderBy: { createdAt: 'desc' },
    })

    // Create session if none
    if (!session) {
      session = await prisma.chatSession.create({
        data: {
          donorId: donor.id,
          phone,
          whatsappAccountId: accountId,
          step: 'greeting',
        },
        include: { messages: true },
      })
    }

    // Get bot config
    const configRows = await prisma.botConfig.findMany()
    const botConfig: Record<string, string> = {}
    configRows.forEach((c) => { botConfig[c.key] = c.value })

    // Build AI history
    const sessionData: SessionData = session.data ? JSON.parse(session.data) : {}
    const history = session.messages.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }))

    const userMessage = text || (mediaData ? '[Donatur mengirim gambar/foto]' : '')
    if (!userMessage) return

    history.push({ role: 'user', content: userMessage })

    await prisma.chatMessage.create({
      data: {
        sessionId: session.id,
        role: 'user',
        content: userMessage,
        mediaUrl: mediaData ? 'inline_base64' : null,
      },
    })

    const systemPrompt = buildDonationSystemPrompt(botConfig, campaigns)
    const aiResponse = await generateAIResponse(history, systemPrompt)
    const { cleanText, step: newStep, data: newData } = parseAIResponse(aiResponse.content)

    await prisma.chatMessage.create({
      data: { sessionId: session.id, role: 'assistant', content: cleanText },
    })

    const updatedData: SessionData = { ...sessionData, ...(newData || {}) }

    await prisma.chatSession.update({
      where: { id: session.id },
      data: {
        step: newStep || session.step,
        data: JSON.stringify(updatedData),
      },
    })

    if (updatedData.donorName && !donor.name) {
      await prisma.donor.update({
        where: { id: donor.id },
        data: { name: updatedData.donorName },
      })
    }

    await sendMessage(accountId, phone, cleanText)

  } catch (err) {
    console.error('[DonationService] Error:', err)
    try {
      await sendMessage(
        accountId,
        phone,
        '⚠️ Maaf, terjadi kesalahan sistem. Silakan coba lagi dalam beberapa saat. Terima kasih 🙏',
      )
    } catch {}
  }
}

async function handleProofUpload(
  accountId: number,
  donorId: number,
  phone: string,
  session: any,
  mediaData: string,
): Promise<void> {
  const sessionData: SessionData = session.data ? JSON.parse(session.data) : {}

  const account = await prisma.whatsAppAccount.findUnique({ where: { id: accountId } })
  let campaignFilter: any = { status: 'ACTIVE' }
  if (account?.campaignIds) {
    const ids = account.campaignIds.split(',').map(Number).filter(Boolean)
    if (ids.length > 0) campaignFilter.id = { in: ids }
  }

  const campaigns = await prisma.campaign.findMany({
    where: campaignFilter,
    orderBy: { createdAt: 'desc' },
  })

  const campaignIndex = (sessionData.campaignIndex || 1) - 1
  const campaign = campaigns[campaignIndex] || campaigns[0]

  if (!campaign) {
    await sendMessage(accountId, phone, '❌ Campaign tidak ditemukan. Silakan mulai ulang percakapan.')
    return
  }

  const donation = await prisma.donation.create({
    data: {
      donorId,
      campaignId: campaign.id,
      amount: sessionData.amount || 0,
      proofImageData: mediaData,
      status: 'PENDING',
    },
  })

  await prisma.chatSession.update({
    where: { id: session.id },
    data: { step: 'completed', isActive: false },
  })

  const confirmMsg = `✅ *Bukti transfer berhasil diterima!*

📋 *Detail Donasi:*
• Donatur: ${sessionData.donorName || 'Anonim'}
• Campaign: *${campaign.name}*
• Jumlah: *Rp${Number(sessionData.amount || 0).toLocaleString('id-ID')}*
• ID Donasi: #${donation.id.toString().padStart(6, '0')}

⏳ Tim kami akan memverifikasi donasi Anda dalam *1x24 jam kerja*.

🌿 Terima kasih telah berkontribusi untuk *${campaign.name}*! Setiap donasi sangat berarti bagi alam Indonesia.

_Untuk donasi lagi, ketik *halo* atau *mulai*_ 💚`

  await prisma.chatMessage.create({
    data: { sessionId: session.id, role: 'assistant', content: confirmMsg },
  })

  await sendMessage(accountId, phone, confirmMsg)
}
