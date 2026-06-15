import { useState } from 'react'
import type { AppSettings, PerformanceStats } from '../types'
import { api } from '../api'

const SETTINGS_KEY = 'trading_bot_settings'

function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY)
    if (raw) return JSON.parse(raw)
  } catch {}
  return { vpsHost: '', apiKey: '', discordWebhook: '' }
}

function persistSettings(s: AppSettings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s))
}

export default function Settings({ onSave }: { onSave: () => void }) {
  const [s, setS] = useState<AppSettings>(loadSettings)
  const [saved, setSaved] = useState(false)
  const [testing, setTesting] = useState(false)
  const [testMsg, setTestMsg] = useState<string | null>(null)
  const [stats, setStats] = useState<PerformanceStats | null>(null)

  function save() {
    persistSettings(s)
    setSaved(true)
    onSave()
    setTimeout(() => setSaved(false), 2000)
  }

  async function testConn() {
    setTesting(true); setTestMsg(null)
    try {
      const status = await api.getStatus()
      setTestMsg('Connected — mode: ' + status.mode)
    } catch (e: any) {
      setTestMsg('Failed: ' + (e?.message || 'timeout'))
    } finally { setTesting(false) }
  }

  async function loadStats() {
    try { setStats(await api.getPerformance()) }
    catch { setTestMsg('Could not load performance stats') }
  }

  const fields = [
    { key: 'vpsHost', label: 'VPS HOST', placeholder: 'http://your-vps-ip:8000', type: 'text' },
    { key: 'apiKey', label: 'API KEY', placeholder: 'bot-api-key', type: 'password' },
    { key: 'discordWebhook', label: 'DISCORD WEBHOOK', placeholder: 'https://discord.com/api/webhooks/...', type: 'text' },
  ] as const

  return (
    <div className='p-4 space-y-4 max-w-md'>
      {fields.map(f => (
        <div key={f.key} className='space-y-1'>
          <label className='text-xs text-muted font-mono'>{f.label}</label>
          <input type={f.type} value={(s as any)[f.key] || ''} placeholder={f.placeholder}
            onChange={e => setS(prev => ({ ...prev, [f.key]: e.target.value }))}
            className='w-full bg-oled border border-border rounded px-3 py-2 text-sm font-mono text-gray-200 placeholder-muted focus:outline-none focus:border-green' />
        </div>
      ))}
      <div className='flex flex-wrap gap-2'>
        <button onClick={save}
          className='px-4 py-2 border border-green text-green text-xs font-mono rounded hover:bg-green/10'>
          {saved ? 'SAVED' : 'SAVE'}
        </button>
        <button onClick={testConn} disabled={testing}
          className='px-4 py-2 border border-border text-gray-400 text-xs font-mono rounded hover:border-gray-400 disabled:opacity-40'>
          {testing ? 'TESTING...' : 'TEST CONNECTION'}
        </button>
        <button onClick={loadStats}
          className='px-4 py-2 border border-border text-gray-400 text-xs font-mono rounded hover:border-gray-400'>
          LOAD STATS
        </button>
      </div>
      {testMsg && (
        <div className={'text-xs font-mono p-2 rounded border ' +
          (testMsg.startsWith('Connected') ? 'text-green border-green' : 'text-red border-red')}>
          {testMsg}
        </div>
      )}
      {stats && (
        <div className='bg-panel border border-border rounded p-3 text-xs font-mono space-y-1'>
          <div className='text-muted mb-1'>PERFORMANCE STATS</div>
          {([
            ['Total Trades', String(stats.total_trades)],
            ['Win Rate', stats.win_rate != null ? (stats.win_rate * 100).toFixed(1) + '%' : '—'],
            ['Total Return', stats.total_return != null ? (stats.total_return * 100).toFixed(2) + '%' : '—'],
            ['Max Drawdown', stats.max_drawdown != null ? (Math.abs(stats.max_drawdown) * 100).toFixed(2) + '%' : '—'],
            ['Sharpe', stats.sharpe_ratio != null ? stats.sharpe_ratio.toFixed(2) : '—'],
          ] as [string, string][]).map(([k, v]) => (
            <div key={k} className='flex justify-between'>
              <span className='text-muted'>{k}</span>
              <span className='text-gray-200'>{v}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
