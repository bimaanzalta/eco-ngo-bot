import prisma from '../../../utils/prisma'
import { getAccountStatus } from '../../../services/whatsapp.service'

export default defineEventHandler(async () => {
  const accounts = await prisma.whatsAppAccount.findMany({
    where: { isActive: true },
    orderBy: { id: 'asc' },
    include: { _count: { select: { sessions: true } } },
  })

  return accounts.map((a) => {
    const live = getAccountStatus(a.id)
    return {
      id: a.id,
      name: a.name,
      sessionDir: a.sessionDir,
      isActive: a.isActive,
      campaignIds: a.campaignIds ? a.campaignIds.split(',').map(Number).filter(Boolean) : [],
      sessionCount: a._count.sessions,
      createdAt: a.createdAt,
      // Live runtime status
      status: live?.status ?? 'disconnected',
      phone: live?.phone ?? a.phone,
    }
  })
})
