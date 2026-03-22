import { sendWhatsAppMessage } from '../../services/whatsapp.service'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const { phone, message } = body

  if (!phone || !message) {
    throw createError({ statusCode: 400, message: 'Phone and message are required' })
  }

  await sendWhatsAppMessage(phone, message)
  return { success: true }
})
