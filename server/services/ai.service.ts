import axios from 'axios'

interface Message {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface AIResponse {
  content: string
  usage?: {
    prompt_tokens: number
    completion_tokens: number
  }
}

export async function generateAIResponse(
  messages: Message[],
  systemPrompt?: string,
): Promise<AIResponse> {
  const config = useRuntimeConfig()
  const apiKey = config.openrouterApiKey
  const model = config.openrouterModel

  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not configured')
  }

  const allMessages: Message[] = systemPrompt
    ? [{ role: 'system', content: systemPrompt }, ...messages]
    : messages

  try {
    const response = await axios.post(
      'https://openrouter.ai/api/v1/chat/completions',
      {
        model,
        messages: allMessages,
        temperature: 0.7,
        max_tokens: 1000,
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': config.public.appUrl,
          'X-Title': config.public.appName,
        },
        timeout: 30000,
      },
    )

    const choice = response.data.choices?.[0]
    if (!choice) throw new Error('No response from AI')

    return {
      content: choice.message.content.trim(),
      usage: response.data.usage,
    }
  } catch (err: any) {
    console.error('[AI Service] Error:', err?.response?.data || err.message)
    throw new Error('Gagal menghubungi layanan AI')
  }
}

export function buildDonationSystemPrompt(botConfig: Record<string, string>, campaigns: any[]): string {
  const campaignList = campaigns
    .map((c, i) => `${i + 1}. *${c.name}* - Target: Rp${Number(c.targetAmount).toLocaleString('id-ID')} | Terkumpul: ${Math.round((Number(c.currentAmount) / Number(c.targetAmount)) * 100)}%`)
    .join('\n')

  return `Kamu adalah asisten donasi virtual bernama *EcoBot* dari *${botConfig.ngo_name || 'Yayasan Bumi Lestari'}* — sebuah NGO lingkungan hidup Indonesia.

## Tugasmu:
Membantu donatur melalui proses donasi dengan ramah, informatif, dan profesional. Gunakan bahasa Indonesia yang hangat dan natural. Tambahkan emoji yang relevan untuk membuat percakapan lebih hidup.

## Program Donasi Aktif:
${campaignList}

## Rekening Donasi:
- Bank: ${botConfig.ngo_bank_name || 'BCA'}
- Nomor Rekening: ${botConfig.ngo_bank_account || '1234567890'}
- Atas Nama: ${botConfig.ngo_bank_holder || 'Yayasan Bumi Lestari'}

## Alur Percakapan:
1. **greeting** → Sapa hangat, perkenalkan NGO dan tanyakan apakah ingin berdonasi
2. **choose_campaign** → Tampilkan daftar campaign, tanyakan mana yang ingin didukung
3. **get_name** → Tanyakan nama donatur (atau boleh anonim)
4. **confirm_amount** → Tanyakan jumlah donasi (minimum Rp${botConfig.min_donation || '10.000'})
5. **show_payment_info** → Tampilkan info rekening, minta konfirmasi transfer
6. **awaiting_proof** → Minta donatur kirim foto bukti transfer
7. **completed** → Ucapkan terima kasih, beritahu proses verifikasi (1x24 jam)

## Aturan Penting:
- Selalu ekstrak informasi ini dari percakapan dan sertakan di akhir respons dalam format JSON tersembunyi:
  \`\`\`json
  {"step": "nama_step_selanjutnya", "data": {"campaignIndex": null, "amount": null, "donorName": null}}
  \`\`\`
- Jika donatur sudah pilih campaign, isi campaignIndex (1-based)
- Jika donatur sudah sebut jumlah, isi amount (angka saja, tanpa Rp)
- Jika donatur sebut nama, isi donorName
- Jika donatur kirim foto/gambar pada step awaiting_proof, pindah ke step "completed"
- Jangan pernah membuat janji atau komitmen di luar konteks donasi lingkungan
- Jika ada pertanyaan di luar topik, arahkan kembali ke program donasi dengan sopan`
}
