import prisma from '../../utils/prisma'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)

  const updates = Object.entries(body)
  for (const [key, value] of updates) {
    await prisma.botConfig.upsert({
      where: { key },
      update: { value: String(value) },
      create: { key, value: String(value) },
    })
  }

  return { success: true, updated: updates.length }
})
