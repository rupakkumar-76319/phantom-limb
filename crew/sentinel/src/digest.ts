/**
 * digest.ts — reads docs/STATUS.md and posts a Telegram digest.
 * Called by the Sentinel bot's daily cron.
 */

import { readFile } from 'fs/promises'
import { resolve } from 'path'

const REPO_ROOT = resolve(new URL('.', import.meta.url).pathname, '../../../')

export async function buildDigest(): Promise<string> {
  let status = ''
  try {
    status = await readFile(resolve(REPO_ROOT, 'docs/STATUS.md'), 'utf-8')
  } catch {
    return '📋 No STATUS.md found yet.'
  }

  const lines = status.split('\n')
  const today = new Date().toISOString().slice(0, 10)
  const todayLines = lines.filter((l) => l.includes(today))

  if (todayLines.length === 0) {
    return `📋 Phantom Limb digest ${today}\nNo entries for today yet.`
  }

  return `👻 Phantom Limb digest ${today}\n\n${todayLines.join('\n')}`
}

export async function postToTelegram(text: string): Promise<void> {
  const token = process.env['TELEGRAM_BOT_TOKEN']
  const chatId = process.env['TELEGRAM_CHAT_ID']
  if (!token || !chatId) {
    console.warn('TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not set — skipping Telegram post')
    return
  }
  const url = `https://api.telegram.org/bot${token}/sendMessage`
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'Markdown' }),
  })
  if (!res.ok) throw new Error(`Telegram API error: ${res.status}`)
}
