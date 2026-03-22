import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  // Seed campaigns
  const campaigns = [
    {
      name: 'Reboisasi Hutan Kalimantan',
      slug: 'reboisasi-hutan-kalimantan',
      description: 'Program penanaman kembali 100.000 pohon di kawasan hutan Kalimantan yang terdampak kebakaran dan deforestasi. Setiap donasi Rp50.000 dapat menanam 1 pohon.',
      targetAmount: 5000000000,
      currentAmount: 1250000000,
      status: 'ACTIVE',
      category: 'Reboisasi',
      location: 'Kalimantan Timur',
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-12-31'),
    },
    {
      name: 'Konservasi Terumbu Karang Raja Ampat',
      slug: 'konservasi-terumbu-karang-raja-ampat',
      description: 'Pemulihan ekosistem terumbu karang di Raja Ampat yang rusak akibat pemutihan karang. Program transplantasi dan pemantauan intensif selama 2 tahun.',
      targetAmount: 3000000000,
      currentAmount: 780000000,
      status: 'ACTIVE',
      category: 'Konservasi Laut',
      location: 'Raja Ampat, Papua Barat',
      startDate: new Date('2024-03-01'),
      endDate: new Date('2025-03-01'),
    },
    {
      name: 'Perlindungan Orangutan Sumatera',
      slug: 'perlindungan-orangutan-sumatera',
      description: 'Program perlindungan habitat dan rehabilitasi orangutan Sumatera yang terancam punah. Mendukung patroli hutan dan pusat rehabilitasi.',
      targetAmount: 2500000000,
      currentAmount: 920000000,
      status: 'ACTIVE',
      category: 'Satwa Liar',
      location: 'Aceh & Sumatera Utara',
      startDate: new Date('2024-02-15'),
      endDate: new Date('2025-02-15'),
    },
    {
      name: 'Mangrove Restoration Sulawesi',
      slug: 'mangrove-restoration-sulawesi',
      description: 'Restorasi 500 hektar hutan mangrove di pesisir Sulawesi untuk melindungi pantai dari abrasi dan memulihkan ekosistem pesisir.',
      targetAmount: 1500000000,
      currentAmount: 450000000,
      status: 'ACTIVE',
      category: 'Ekosistem Pesisir',
      location: 'Sulawesi Selatan',
      startDate: new Date('2024-04-01'),
      endDate: new Date('2024-10-01'),
    },
  ]

  for (const campaign of campaigns) {
    await prisma.campaign.upsert({
      where: { slug: campaign.slug },
      update: {},
      create: campaign,
    })
  }

  // Seed bot config
  const configs = [
    { key: 'ngo_name', value: 'Yayasan Bumi Lestari' },
    { key: 'ngo_bank_name', value: 'BCA' },
    { key: 'ngo_bank_account', value: '1234567890' },
    { key: 'ngo_bank_holder', value: 'Yayasan Bumi Lestari' },
    { key: 'greeting_message', value: 'Halo! Selamat datang di *Yayasan Bumi Lestari* 🌿\n\nTerima kasih telah peduli terhadap lingkungan Indonesia!\n\nSaya adalah asisten virtual yang akan membantu Anda berdonasi untuk program konservasi kami.' },
    { key: 'min_donation', value: '10000' },
  ]

  for (const config of configs) {
    await prisma.botConfig.upsert({
      where: { key: config.key },
      update: { value: config.value },
      create: config,
    })
  }

  // Seed default WhatsApp account (if none exists)
  const accountCount = await prisma.whatsAppAccount.count()
  if (accountCount === 0) {
    await prisma.whatsAppAccount.create({
      data: {
        name: 'Bot Utama',
        sessionDir: './whatsapp-session/bot-utama',
        isActive: true,
        campaignIds: null, // handle all campaigns
      },
    })
    console.log('📱 Created default WhatsApp account: Bot Utama')
  }

  // Seed default users
  const defaultUsers = [
    { name: 'Super Admin', email: 'superadmin@econgobot.com', password: 'superadmin123', role: 'SUPER_ADMIN' },
    { name: 'Admin',       email: 'admin@econgobot.com',      password: 'admin123',      role: 'ADMIN' },
    { name: 'Verifikator', email: 'verifier@econgobot.com',   password: 'verifier123',   role: 'VERIFIER' },
  ]

  for (const u of defaultUsers) {
    const hashed = await bcrypt.hash(u.password, 12)
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: { name: u.name, email: u.email, password: hashed, role: u.role },
    })
  }
  console.log('👤 Users seeded: superadmin / admin / verifier')

  console.log('✅ Seeding completed!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
