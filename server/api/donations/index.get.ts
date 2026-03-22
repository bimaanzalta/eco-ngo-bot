import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const page = parseInt(query.page as string || '1')
  const limit = parseInt(query.limit as string || '20')
  const status = query.status as string | undefined
  const campaignId = query.campaignId ? parseInt(query.campaignId as string) : undefined

  const where: any = {}
  if (status) where.status = status
  if (campaignId) where.campaignId = campaignId

  const [donations, total] = await Promise.all([
    prisma.donation.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        donor: { select: { id: true, name: true, phone: true } },
        campaign: { select: { id: true, name: true, slug: true } },
      },
    }),
    prisma.donation.count({ where }),
  ])

  return {
    data: donations.map((d) => ({
      ...d,
      amount: Number(d.amount),
      // Don't send large base64 in list view
      proofImageData: d.proofImageData ? 'has_image' : null,
    })),
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  }
})
