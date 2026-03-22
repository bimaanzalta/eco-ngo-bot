export default defineNuxtRouteMiddleware(async (to) => {
  const { user, initialized, fetchMe, can } = useAuth()

  if (!initialized.value) await fetchMe()

  // Redirect ke login jika belum auth
  if (!user.value) return navigateTo('/login')

  // Role-based page restrictions
  const roleRestricted: Record<string, boolean> = {
    '/campaigns':    !can.value.manageCampaigns,
    '/conversations':!can.value.manageCampaigns,
    '/whatsapp':     !can.value.manageWhatsApp,
    '/settings':     !can.value.manageSettings,
    '/users':        !can.value.manageUsers,
  }

  const base = '/' + (to.path.split('/')[1] || '')
  if (roleRestricted[base]) return navigateTo('/')
})
