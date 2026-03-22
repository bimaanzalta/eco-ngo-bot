import { getAllAccountStatuses } from '../../services/whatsapp.service'

export default defineEventHandler(async () => {
  const accounts = getAllAccountStatuses()
  const connected = accounts.find((a) => a.status === 'connected')
  return {
    // Legacy single-account shape
    status: connected?.status ?? accounts[0]?.status ?? 'disconnected',
    phone: connected?.phone ?? null,
    // Multi-account data
    accounts,
  }
})
