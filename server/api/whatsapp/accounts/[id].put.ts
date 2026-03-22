import prisma from '../../../utils/prisma'

export default defineEventHandler(async (event) => {
  const id = parseInt(getRouterParam(event, 'id') || '0')
  const body = await readBody(event)
  const { name, campaignIds, isActive } = body

  const account = await prisma.whatsAppAccount.update({
    where: { id },
    data: {
      ...(name !== undefined && { name }),
      ...(isActive !== undefined && { isActive }),
      ...(campaignIds !== undefined && {
        campaignIds: Array.isArray(campaignIds) && campaignIds.length > 0
          ? campaignIds.join(',')
          : null,
      }),
    },
  })

  return { success: true, account }
})
