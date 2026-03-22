import { getAllAccountStatuses } from '../../services/whatsapp.service'
import QRCode from 'qrcode'

export default defineEventHandler(async () => {
  // Return QR from first account that needs scanning
  const accounts = getAllAccountStatuses()
  const pending = accounts.find((a) => a.status === 'qr_ready' && a.qr)
  const connected = accounts.find((a) => a.status === 'connected')

  if (connected && !pending) {
    return { status: 'connected', qrImage: null }
  }

  if (!pending?.qr) {
    return { status: accounts[0]?.status ?? 'disconnected', qrImage: null }
  }

  const qrImage = await QRCode.toDataURL(pending.qr, {
    width: 300, margin: 2,
    color: { dark: '#10b981', light: '#020408' },
  })

  return { status: 'qr_ready', qrImage, accountId: pending.id, accountName: pending.name }
})
