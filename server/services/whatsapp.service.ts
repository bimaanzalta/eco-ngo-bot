import {
  makeWASocket,
  DisconnectReason,
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  makeCacheableSignalKeyStore,
  type WASocket,
} from '@whiskeysockets/baileys'
import { Boom } from '@hapi/boom'
import { existsSync, mkdirSync, rmSync } from 'fs'
import { EventEmitter as NodeEventEmitter } from 'events'

export interface AccountStatus {
  id: number
  name: string
  status: 'disconnected' | 'connecting' | 'qr_ready' | 'connected'
  phone: string | null
  qr: string | null
}

interface BotInstance {
  socket: WASocket | null
  status: AccountStatus['status']
  qr: string | null
  phone: string | null
  sessionDir: string
  name: string
}

// Global manager singleton
const instances = new Map<number, BotInstance>()

export const botEvents = new NodeEventEmitter()

type MessageHandler = (
  accountId: number,
  phone: string,
  message: string,
  mediaData?: string,
) => Promise<void>

let globalMessageHandler: MessageHandler | null = null

export function setMessageHandler(handler: MessageHandler) {
  globalMessageHandler = handler
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

function clearSession(dir: string) {
  try {
    if (existsSync(dir)) {
      rmSync(dir, { recursive: true, force: true })
      mkdirSync(dir, { recursive: true })
      console.log(`[WA] Session cleared: ${dir}`)
    }
  } catch (e) {
    console.error(`[WA] Failed to clear session ${dir}:`, e)
  }
}

function makeLogger(accountId: number) {
  return {
    level: 'silent',
    trace: () => {},
    debug: () => {},
    info:  () => {},
    warn:  () => {},
    error: (obj: any) => {
      if (obj?.err?.name === 'PreKeyError') return
      if (obj?.err?.message?.includes('PreKey')) return
      console.error(`[WA #${accountId}]`, obj)
    },
    fatal: (obj: any) => console.error(`[WA #${accountId} FATAL]`, obj),
    child: () => ({
      level: 'silent',
      trace: () => {}, debug: () => {}, info: () => {},
      warn:  () => {}, error: () => {}, fatal: () => {},
      child: () => ({} as any),
    }),
  } as any
}

// ─── Core: start one account ──────────────────────────────────────────────────

export async function startAccount(accountId: number, sessionDir: string, name: string): Promise<void> {
  const existing = instances.get(accountId)
  if (existing?.status === 'connected') return

  if (!existsSync(sessionDir)) mkdirSync(sessionDir, { recursive: true })

  // Init or update instance entry
  instances.set(accountId, {
    socket: null,
    status: 'connecting',
    qr: null,
    phone: null,
    sessionDir,
    name,
  })

  botEvents.emit('status', accountId, 'connecting')

  const { state, saveCreds } = await useMultiFileAuthState(sessionDir)
  const { version } = await fetchLatestBaileysVersion()

  const socket = makeWASocket({
    version,
    auth: {
      creds: state.creds,
      keys: makeCacheableSignalKeyStore(state.keys, console as any),
    },
    browser: [`EcoBot-${accountId}`, 'Chrome', '1.0.0'],
    syncFullHistory: false,
    markOnlineOnConnect: true,
    generateHighQualityLinkPreview: false,
    logger: makeLogger(accountId),
  })

  // Keep socket reference
  const inst = instances.get(accountId)!
  inst.socket = socket

  // ── Connection lifecycle ──────────────────────────────────────────────────
  socket.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect, qr } = update
    const inst = instances.get(accountId)!

    if (qr) {
      inst.qr = qr
      inst.status = 'qr_ready'
      botEvents.emit('qr', accountId, qr)
      console.log(`[WA #${accountId}] QR ready — scan now`)
    }

    if (connection === 'close') {
      inst.status = 'disconnected'
      inst.qr = null
      inst.socket = null
      inst.phone = null

      const statusCode = (lastDisconnect?.error as Boom)?.output?.statusCode
      console.log(`[WA #${accountId}] Disconnected — code: ${statusCode}`)
      botEvents.emit('status', accountId, 'disconnected')

      const shouldClear =
        statusCode === DisconnectReason.loggedOut ||
        statusCode === 401 ||
        statusCode === DisconnectReason.badSession ||
        statusCode === 500

      if (shouldClear) {
        console.log(`[WA #${accountId}] Clearing session — will show new QR`)
        clearSession(sessionDir)
      }

      // Always restart (clear or not)
      setTimeout(() => startAccount(accountId, sessionDir, name), shouldClear ? 2000 : 5000)

    } else if (connection === 'open') {
      inst.status = 'connected'
      inst.qr = null
      inst.phone = (socket as any).user?.id?.split(':')[0] || null
      botEvents.emit('status', accountId, 'connected')
      console.log(`[WA #${accountId}] Connected as +${inst.phone}`)
    }
  })

  socket.ev.on('creds.update', saveCreds)

  // ── Incoming messages ─────────────────────────────────────────────────────
  socket.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return

    for (const msg of messages) {
      if (msg.key.fromMe || !msg.message) continue
      const phone = msg.key.remoteJid?.replace('@s.whatsapp.net', '') || ''
      if (!phone || phone.includes('-')) continue

      const textContent =
        msg.message?.conversation ||
        msg.message?.extendedTextMessage?.text ||
        msg.message?.imageMessage?.caption ||
        ''

      let mediaData: string | undefined
      if (msg.message?.imageMessage) {
        try {
          const buf = await socket.downloadMediaMessage(msg, 'buffer', {})
          if (Buffer.isBuffer(buf)) {
            const mime = msg.message.imageMessage.mimetype || 'image/jpeg'
            mediaData = `data:${mime};base64,${buf.toString('base64')}`
          }
        } catch (e) {
          console.error(`[WA #${accountId}] Media download error:`, e)
        }
      }

      globalMessageHandler?.(accountId, phone, textContent, mediaData).catch((err) => {
        console.error(`[WA #${accountId}] Handler error:`, err)
      })
    }
  })
}

// ─── Stop one account ─────────────────────────────────────────────────────────

export function stopAccount(accountId: number) {
  const inst = instances.get(accountId)
  if (!inst) return
  try { inst.socket?.end(undefined) } catch {}
  inst.socket = null
  inst.status = 'disconnected'
  inst.qr = null
  console.log(`[WA #${accountId}] Stopped`)
}

// ─── Public getters ───────────────────────────────────────────────────────────

export function getAccountStatus(accountId: number): AccountStatus | null {
  const inst = instances.get(accountId)
  if (!inst) return null
  return {
    id: accountId,
    name: inst.name,
    status: inst.status,
    phone: inst.phone,
    qr: inst.qr,
  }
}

export function getAllAccountStatuses(): AccountStatus[] {
  return Array.from(instances.entries()).map(([id, inst]) => ({
    id,
    name: inst.name,
    status: inst.status,
    phone: inst.phone,
    qr: inst.qr,
  }))
}

// ─── Send helpers ─────────────────────────────────────────────────────────────

export async function sendMessage(accountId: number, phone: string, message: string): Promise<void> {
  const inst = instances.get(accountId)
  if (!inst?.socket || inst.status !== 'connected') {
    throw new Error(`Account #${accountId} not connected`)
  }
  const jid = phone.includes('@') ? phone : `${phone}@s.whatsapp.net`
  try {
    await inst.socket.sendMessage(jid, { text: message })
  } catch (err: any) {
    if (err?.message?.includes('Connection Closed')) {
      console.warn(`[WA #${accountId}] Send skipped — connection closed`)
      return
    }
    throw err
  }
}

// Legacy single-account compat (used by verify notification etc.)
export async function sendWhatsAppMessage(phone: string, message: string): Promise<void> {
  // Find first connected account
  for (const [id, inst] of instances) {
    if (inst.status === 'connected') {
      return sendMessage(id, phone, message)
    }
  }
  throw new Error('No connected WhatsApp account')
}

// Find which account should handle a given phone/campaign
export function resolveAccountForCampaign(campaignId: number): number | null {
  // Find account that has this campaign assigned (or a catch-all account)
  let catchAll: number | null = null
  for (const [id] of instances) {
    catchAll = id // fallback to last one
  }
  return catchAll
}
