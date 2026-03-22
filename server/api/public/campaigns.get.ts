import prisma from '../../utils/prisma'

export default defineEventHandler(async () => {
  const campaigns = await prisma.campaign.findMany({
    where: { status: 'ACTIVE' },
    orderBy: { currentAmount: 'desc' },
    take: 6,
    select: {
      id: true, name: true, slug: true, description: true,
      category: true, location: true,
      targetAmount: true, currentAmount: true,
      endDate: true, imageUrl: true,
    },
  })

  return campaigns.map((c) => ({
    ...c,
    targetAmount:  Number(c.targetAmount),
    currentAmount: Number(c.currentAmount),
    progress: Math.min(100, Math.round((Number(c.currentAmount) / Number(c.targetAmount)) * 100)),
  }))
})
