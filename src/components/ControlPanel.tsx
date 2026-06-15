import { useState } from 'react'
import type { BotStatus } from '../types'
import { api } from '../api'

interface Props {
  status: BotStatus | null
  onRefresh: () => void
}

function fmtUSD(n: number | null | undefined) {
  if (n == null) return '—'
  return '$' + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function ControlPanel({ status, onRefresh }: Props) {
  const [budget, setBudget] = useState('1000')
  const [loading, setLoading] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [modeLoading, setModeLoading] = useState(false)

  const session = status?.active_session
  const isActive = session?.status === 'active'
  const isPaused = session?.status === 'paused'
  const isHalted = status?.kill_switch_halted

  async function act(fn: () => Promise<any>) {
    setLoading(true); setError(null)
    try { await fn(); await onRefresh() }
    catch (e: any) { setError(e?.response?.data?.detail || e?.message || 'Error') }
    finally { setLoading(false) }
  }

  async function toggleMode() {
    if (!status) return
    const next = status.mode === 'paper' ? 'live' : 'paper'
    if (next === 'live' && !window.confirm('Switch to LIVE mode? Real money will be traded.')) return
    setModeLoading(true)
    try { await api.setMode(next); await onRefresh() }
    catch (e: any) { setError(e?.response?.data?.detail || 'Mode switch failed') }
    finally { setModeLoading(false) }
  }


  return (
    <div className='p-4 space-y-4 max-w-md'>
      {isHalted && (
        <div className='border border-red rounded p-3 font-mono text-xs text-red flex items-center justify-between'>
          <span>KILL SWITCH ACTIVE</span>
          <button onClick={() => act(() => api.clearHalt())} className='underline hover:text-gray-200'>Clear halt</button>
        </div>
      )}
      {error && (
        <div className='border border-red rounded p-3 font-mono text-xs text-red'>{error}</div>
      )}
      <div className='bg-panel border border-border rounded p-3 flex items-center justify-between'>
        <div>
          <div className='text-xs text-muted font-mono'>TRADING MODE</div>
          <div className={'text-sm font-mono mt-0.5 ' + (status?.mode === 'live' ? 'text-green' : 'text-blue')}>
            {status?.mode === 'live' ? 'LIVE' : 'PAPER'}
          </div>
        </div>
        <button
          onClick={toggleMode}
          disabled={modeLoading || isActive}
          title={isActive ? 'Stop session before switching mode' : ''}
          className={'px-3 py-1.5 text-xs font-mono rounded border ' + (status?.mode === 'live'
            ? 'border-blue text-blue hover:bg-blue/10'
            : 'border-green text-green hover:bg-green/10') + ' disabled:opacity-40 disabled:cursor-not-allowed'}
        >
          {modeLoading ? '...' : (status?.mode === 'live' ? 'Switch to Paper' : 'Switch to Live')}
        </button>
      </div>
      {!session && (
        <div className='space-y-1'>
          <label className='text-xs text-muted font-mono'>BUDGET (USDT)</label>
          <input type='number' value={budget} onChange={e => setBudget(e.target.value)}
            className='w-full bg-oled border border-border rounded px-3 py-2 text-sm font-mono text-gray-200 focus:outline-none focus:border-green' />
        </div>
      )}
      <div className='flex flex-wrap gap-2'>
        {!session && (
          <button disabled={loading} onClick={() => act(() => api.start(parseFloat(budget)))}
            className='px-4 py-2 border border-green text-green text-xs font-mono rounded hover:bg-green/10 disabled:opacity-40'>RUN</button>
        )}
        {isActive && (
          <button disabled={loading} onClick={() => act(() => api.stop())}
            className='px-4 py-2 border border-yellow text-yellow text-xs font-mono rounded hover:bg-yellow/10 disabled:opacity-40'>PAUSE</button>
        )}
        {isPaused && (
          <button disabled={loading} onClick={() => act(() => api.resume())}
            className='px-4 py-2 border border-green text-green text-xs font-mono rounded hover:bg-green/10 disabled:opacity-40'>RESUME</button>
        )}
        {(session || status?.current_position) && (
          <button disabled={loading} onClick={() => setConfirm(true)}
            className='px-4 py-2 border border-red text-red text-xs font-mono rounded hover:bg-red/10 disabled:opacity-40'>EMERGENCY EXIT</button>
        )}
      </div>
      {session && (
        <div className='bg-panel border border-border rounded p-3 text-xs font-mono space-y-1'>
          {[
            ['Session ID', String(session.id)],
            ['Status', session.status.toUpperCase()],
            ['Budget', fmtUSD(session.budget_usdt)],
            ['Realized PnL', fmtUSD(session.realized_pnl)],
          ].map(([k, v]) => (
            <div key={k} className='flex justify-between'>
              <span className='text-muted'>{k}</span>
              <span className={k === 'Status' ? (isActive ? 'text-green' : isPaused ? 'text-yellow' : 'text-red') : ''}>
                {v}
              </span>
            </div>
          ))}
        </div>
      )}
      {confirm && (
        <div className='fixed inset-0 bg-black/80 flex items-center justify-center z-50'>
          <div className='bg-panel border border-red rounded p-6 max-w-sm w-full mx-4 space-y-4'>
            <p className='font-mono text-sm text-red'>CONFIRM EMERGENCY EXIT</p>
            <p className='text-xs text-muted'>This will market-sell your entire position immediately. Cannot be undone.</p>
            <div className='flex gap-3'>
              <button onClick={() => { setConfirm(false); act(() => api.emergencyExit()) }}
                className='flex-1 py-2 border border-red text-red text-xs font-mono rounded hover:bg-red/10'>CONFIRM EXIT</button>
              <button onClick={() => setConfirm(false)}
                className='flex-1 py-2 border border-border text-gray-400 text-xs font-mono rounded hover:border-gray-400'>CANCEL</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
