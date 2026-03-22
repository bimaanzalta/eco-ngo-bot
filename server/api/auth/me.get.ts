import { requireAuth } from '../../utils/auth'

export default defineEventHandler((event) => {
  return requireAuth(event)
})
