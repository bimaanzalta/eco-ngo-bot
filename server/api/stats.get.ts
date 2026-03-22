import prisma from '../utils/prisma'

export default defineEventHandler(async () => {
  const [
    totalCampaigns,
    activeCampaigns,
    totalDonations,
    pendingDonations,
    verifiedDonations,
    totalDonors,
    amountResult,
    recentDonations,
  ] = await Promise.all([
    prisma.campaign.count(),
    prisma.campaign.count({ where: { status: 'ACTIVE' } }),
    prisma.donation.count(),
    prisma.donation.count({ where: { status: 'PENDING' } }),
    prisma.donation.count({ where: { status: 'VERIFIED' } }),
    prisma.donor.count(),
    prisma.donation.aggregate({
      where: { status: 'VERIFIED' },
      _sum: { amount: true },
    }),
    prisma.donation.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        donor: true,
        campaign: { select: { name: true, slug: true } },
      },
    }),
  ])

  return {
    totalCampaigns,
    activeCampaigns,
    totalDonations,
    pendingDonations,
    verifiedDonations,
    totalDonors,
    totalAmount: Number(amountResult._sum.amount || 0),
    recentDonations: recentDonations.map((d) => ({
      id: d.id,
      donor: d.donor.name || d.donor.phone,
      campaign: d.campaign.name,
      amount: Number(d.amount),
      status: d.status,
      createdAt: d.createdAt,
    })),
  }
})
