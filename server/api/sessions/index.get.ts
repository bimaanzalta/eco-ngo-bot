import prisma from '../../utils/prisma'

export default defineEventHandler(async () => {
  return prisma.chatSession.findMany({
    orderBy: { updatedAt: 'desc' },
    take: 50,
    include: {
      donor: { select: { id: true, name: true, phone: true } },
      _count: { select: { messages: true } },
    },
  })
})
