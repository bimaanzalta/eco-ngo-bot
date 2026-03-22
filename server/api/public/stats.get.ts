import prisma from '../../utils/prisma'

export default defineEventHandler(async () => {
  const [totalDonations, totalCampaigns, totalDonors, verifiedSum] = await Promise.all([
    prisma.donation.count({ where: { status: 'VERIFIED' } }),
    prisma.campaign.count({ where: { status: 'ACTIVE' } }),
    prisma.donor.count(),
    prisma.donation.aggregate({
      _sum: { amount: true },
      where: { status: 'VERIFIED' },
    }),
  ])

  return {
    totalDonations,
    totalCampaigns,
    totalDonors,
    totalAmount: Number(verifiedSum._sum.amount || 0),
  }
})
