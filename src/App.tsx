import { useState, useEffect, useCallback } from 'react'
import { api } from './api'
import type { BotStatus } from './types'
import Dashboard from './components/Dashboard'
import ControlPanel from './components/ControlPanel'
import TradeHistory from './components/TradeHistory'
import Settings from './components/Settings'

type Tab = 'dashboard' | 'control' | 'history' | 'settings'

export default function App() {
  const [tab, setTab] = useState<Tab>('dashboard')
  const [status, setStatus] = useState<BotStatus | null>(null)
  const [offline, setOffline] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchStatus = useCallback(async () => {
    try {
      const s = await api.getStatus()
      setStatus(s)
      setOffline(false)
      setError(null)
    } catch (e: any) {
      setOffline(true)
      setError(e?.message || 'Connection failed')
    }
  }, [])

  useEffect(() => {
    fetchStatus()
    const id = setInterval(fetchStatus, 30000)
    return () => clearInterval(id)
  }, [fetchStatus])

  const tabs = [
    { id: 'dashboard' as Tab, label: 'Dashboard' },
    { id: 'control' as Tab, label: 'Control Panel' },
    { id: 'history' as Tab, label: 'Trade History' },
    { id: 'settings' as Tab, label: 'Settings' },
  ]

  const modeColor = status?.mode === 'live' ? 'text-green' : 'text-blue'
  const haltColor = status?.kill_switch_halted ? 'text-red' : offline ? 'text-yellow' : 'text-green'
  const haltLabel = status?.kill_switch_halted ? 'HALTED' : offline ? 'OFFLINE' : 'ONLINE'

  return (
    <div className='min-h-screen bg-oled text-gray-200 flex flex-col'>
      <div className='flex items-center justify-between px-4 py-2 bg-panel border-b border-border'>
        <div className='flex items-center gap-3'>
          <span className='font-mono font-bold text-sm tracking-widest text-gray-100'>TRADING BOT</span>
          {status && <span className={'text-xs font-mono ' + modeColor}>[{status.mode.toUpperCase()}]</span>}
        </div>
        <div className='flex items-center gap-2'>
          <span className={'text-xs font-mono ' + haltColor}>{haltLabel}</span>
          {offline && error && <span className='text-xs text-muted max-w-xs overflow-hidden'>{error}</span>}
        </div>
      </div>
      <div className='flex border-b border-border bg-panel'>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={'px-5 py-2.5 text-xs font-mono tracking-wider transition-colors ' +
              (tab === t.id ? 'text-green border-b-2 border-green' : 'text-muted hover:text-gray-300')}
          >{t.label}</button>
        ))}
      </div>
      <div className='flex-1 overflow-auto'>
        {tab === 'dashboard' && <Dashboard status={status} offline={offline} onRefresh={fetchStatus} />}
        {tab === 'control' && <ControlPanel status={status} onRefresh={fetchStatus} />}
        {tab === 'history' && <TradeHistory />}
        {tab === 'settings' && <Settings onSave={fetchStatus} />}
      </div>
    </div>
  )
}
