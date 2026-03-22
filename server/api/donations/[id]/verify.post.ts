import prisma from '../../../utils/prisma'
import { sendWhatsAppMessage } from '../../../services/whatsapp.service'

export default defineEventHandler(async (event) => {
  const id = parseInt(getRouterParam(event, 'id') || '0')
  const body = await readBody(event)
  const { action, rejectedReason } = body // action: 'verify' | 'reject'

  const donation = await prisma.donation.findUnique({
    where: { id },
    include: {
      donor: true,
      campaign: true,
    },
  })

  if (!donation) {
    throw createError({ statusCode: 404, message: 'Donation not found' })
  }

  if (donation.status !== 'PENDING') {
    throw createError({ statusCode: 400, message: 'Donation already processed' })
  }

  if (action === 'verify') {
    // Update donation status
    await prisma.donation.update({
      where: { id },
      data: {
        status: 'VERIFIED',
        verifiedAt: new Date(),
        verifiedBy: 'admin',
      },
    })

    // Update campaign current amount
    await prisma.campaign.update({
      where: { id: donation.campaignId },
      data: {
        currentAmount: {
          increment: donation.amount,
        },
      },
    })

    // Notify donor via WhatsApp
    const notifMsg = `✅ *Donasi Anda Telah Diverifikasi!*

🎉 Selamat! Tim *${donation.campaign.name}* telah memverifikasi donasi Anda.

📋 *Detail:*
• ID: #${id.toString().padStart(6, '0')}
• Jumlah: *Rp${Number(donation.amount).toLocaleString('id-ID')}*
• Campaign: *${donation.campaign.name}*

🌿 Dana Anda akan segera digunakan untuk mendukung program konservasi kami. Terima kasih telah menjadi bagian dari *Pejuang Bumi Lestari*! 💚

_Pantau perkembangan campaign di: ${useRuntimeConfig().public.appUrl}_`

    try {
      await sendWhatsAppMessage(donation.donor.phone, notifMsg)
    } catch (e) {
      console.warn('[Verify] Could not send WhatsApp notification:', e)
    }

    return { success: true, status: 'VERIFIED' }

  } else if (action === 'reject') {
    await prisma.donation.update({
      where: { id },
      data: {
        status: 'REJECTED',
        rejectedReason: rejectedReason || 'Bukti transfer tidak valid',
      },
    })

    // Notify donor
    const rejectMsg = `❌ *Donasi Tidak Dapat Diverifikasi*

Mohon maaf, donasi Anda dengan ID #${id.toString().padStart(6, '0')} tidak dapat diverifikasi.

📌 *Alasan:* ${rejectedReason || 'Bukti transfer tidak valid atau tidak terbaca.'}

💡 *Langkah selanjutnya:*
Silakan kirim ulang bukti transfer yang jelas dengan:
• Tanggal & waktu transfer terlihat
• Jumlah transfer terlihat jelas
• Nama pengirim tercantum

Ketik *ulang* untuk memulai proses donasi baru, atau hubungi kami untuk bantuan lebih lanjut. 🙏`

    try {
      await sendWhatsAppMessage(donation.donor.phone, rejectMsg)
    } catch (e) {
      console.warn('[Reject] Could not send WhatsApp notification:', e)
    }

    return { success: true, status: 'REJECTED' }
  }

  throw createError({ statusCode: 400, message: 'Invalid action. Use "verify" or "reject"' })
})
