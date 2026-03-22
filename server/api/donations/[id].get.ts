import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const id = parseInt(getRouterParam(event, 'id') || '0')

  const donation = await prisma.donation.findUnique({
    where: { id },
    include: {
      donor: true,
      campaign: true,
    },
  })

  if (!donation) {
    throw createError({ statusCode: 404, message: 'Donation not found' })
  }

  return {
    ...donation,
    amount: Number(donation.amount),
  }
})
