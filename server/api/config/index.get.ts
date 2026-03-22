import prisma from '../../utils/prisma'

export default defineEventHandler(async () => {
  const configs = await prisma.botConfig.findMany()
  const result: Record<string, string> = {}
  configs.forEach((c) => { result[c.key] = c.value })
  return result
})
