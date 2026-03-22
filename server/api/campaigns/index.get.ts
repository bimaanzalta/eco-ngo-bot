import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const status = query.status as string | undefined

  const campaigns = await prisma.campaign.findMany({
    where: status ? { status: status as any } : undefined,
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { donations: true } },
    },
  })

  return campaigns.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    description: c.description,
    imageUrl: c.imageUrl,
    targetAmount: Number(c.targetAmount),
    currentAmount: Number(c.currentAmount),
    progress: Math.min(100, Math.round((Number(c.currentAmount) / Number(c.targetAmount)) * 100)),
    status: c.status,
    category: c.category,
    location: c.location,
    startDate: c.startDate,
    endDate: c.endDate,
    donationCount: c._count.donations,
  }))
})
