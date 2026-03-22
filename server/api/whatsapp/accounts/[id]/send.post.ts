import { sendMessage } from '../../../../services/whatsapp.service'

export default defineEventHandler(async (event) => {
  const id = parseInt(getRouterParam(event, 'id') || '0')
  const { phone, message } = await readBody(event)

  if (!phone || !message) {
    throw createError({ statusCode: 400, message: 'phone and message required' })
  }

  await sendMessage(id, phone, message)
  return { success: true }
})
