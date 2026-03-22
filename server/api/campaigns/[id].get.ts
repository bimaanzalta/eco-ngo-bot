import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const id = parseInt(getRouterParam(event, 'id') || '0')

  const campaign = await prisma.campaign.findUnique({
    where: { id },
    include: {
      donations: {
        where: { status: 'VERIFIED' },
        include: { donor: { select: { name: true, phone: true } } },
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
      _count: { select: { donations: true } },
    },
  })

  if (!campaign) {
    throw createError({ statusCode: 404, message: 'Campaign not found' })
  }

  return {
    ...campaign,
    targetAmount: Number(campaign.targetAmount),
    currentAmount: Number(campaign.currentAmount),
    progress: Math.min(100, Math.round((Number(campaign.currentAmount) / Number(campaign.targetAmount)) * 100)),
    donations: campaign.donations.map((d) => ({
      ...d,
      amount: Number(d.amount),
    })),
  }
})
