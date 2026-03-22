import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const { name, description, targetAmount, category, location, startDate, endDate, imageUrl } = body

  if (!name || !description || !targetAmount || !category || !startDate) {
    throw createError({ statusCode: 400, message: 'Missing required fields' })
  }

  // Generate slug
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    + '-' + Date.now()

  const campaign = await prisma.campaign.create({
    data: {
      name,
      slug,
      description,
      targetAmount: parseFloat(targetAmount),
      category,
      location,
      startDate: new Date(startDate),
      endDate: endDate ? new Date(endDate) : null,
      imageUrl,
      status: 'ACTIVE',
    },
  })

  return campaign
})
