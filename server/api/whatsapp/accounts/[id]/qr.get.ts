import { getAccountStatus } from '../../../../services/whatsapp.service'
import QRCode from 'qrcode'

export default defineEventHandler(async (event) => {
  const id = parseInt(getRouterParam(event, 'id') || '0')
  const account = getAccountStatus(id)

  if (!account) {
    return { status: 'not_started', qrImage: null }
  }

  if (account.status === 'connected') {
    return { status: 'connected', qrImage: null, phone: account.phone }
  }

  if (!account.qr) {
    return { status: account.status, qrImage: null }
  }

  const qrImage = await QRCode.toDataURL(account.qr, {
    width: 300,
    margin: 2,
    color: { dark: '#10b981', light: '#020408' },
  })

  return { status: account.status, qrImage, phone: account.phone }
})
