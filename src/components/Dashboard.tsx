import { useState, useEffect } from 'react'
import type { BotStatus, Trade } from '../types'
import { api } from '../api'
import PositionCard from './PositionCard'
import PnLChart from './PnLChart'

interface Props {
  status: BotStatus | null
  offline: boolean
  onRefresh: () => void
}

function fmt(n: number | null | undefined) {
  if (n == null) return '—'
  return '$' + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function fmtPct(n: number | null | undefined) {
  if (n == null) return '—'
  return (n >= 0 ? '+' : '') + n.toFixed(2) + '%'
}

export default function Dashboard({ status, onRefresh }: Props) {
  const [trades, setTrades] = useState<Trade[]>([])

  useEffect(() => {
    api.getTrades(50).then(setTrades).catch(() => {})
  }, [])

  const pnlColor = status?.pnl_pct != null ? (status.pnl_pct >= 0 ? 'text-green' : 'text-red') : 'text-muted'
  const lastRun = status?.last_run_at ? new Date(status.last_run_at * 1000).toLocaleString() : 'Never'

  const cards = [
    { label: 'Portfolio', value: fmt(status?.portfolio_value) },
    { label: 'Session PnL', value: fmtPct(status?.pnl_pct), color: pnlColor },
    { label: 'Budget', value: fmt(status?.active_session?.budget_usdt) },
    { label: 'Last Run', value: lastRun, small: true },
  ]

  return (
    <div className='p-4 space-y-4'>
      <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
        {cards.map(c => (
          <div key={c.label} className='bg-panel border border-border rounded p-3'>
            <div className='text-xs text-muted font-mono'>{c.label}</div>
            <div className={'font-mono mt-1 ' + (c.small ? 'text-xs' : 'text-sm') + ' ' + (c.color || 'text-gray-200')}>
              {c.value}
            </div>
          </div>
        ))}
      </div>
      <PositionCard position={status?.current_position || null} session={status?.active_session || null} portfolioValue={status?.portfolio_value || null} pnlPct={status?.pnl_pct || null} />
      <PnLChart trades={trades} />
      <div className='bg-panel border border-border rounded'>
        <div className='px-4 py-2 border-b border-border flex items-center justify-between'>
          <span className='text-xs text-muted font-mono'>RECENT TRADES</span>
          <button onClick={onRefresh} className='text-xs text-muted hover:text-gray-300 font-mono'>Refresh</button>
        </div>
        {trades.length === 0 ? (
          <div className='p-4 text-sm text-muted font-mono'>No trades yet</div>
        ) : (
          <table className='w-full text-xs font-mono'>
            <thead><tr className='border-b border-border'>
              {['Date', 'Side', 'Price', 'Amount', 'Reason'].map(h => (
                <th key={h} className='px-3 py-2 text-left text-muted'>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {trades.slice(0, 5).map(t => (
                <tr key={t.id} className='border-b border-border hover:bg-oled'>
                  <td className='px-3 py-1.5 text-muted'>{t.filled_at ? new Date(t.filled_at * 1000).toLocaleDateString() : '—'}</td>
                  <td className={'px-3 py-1.5 ' + (t.side === 'buy' ? 'text-green' : 'text-red')}>{t.side.toUpperCase()}</td>
                  <td className='px-3 py-1.5'>{fmt(t.price)}</td>
                  <td className='px-3 py-1.5'>{t.amount.toFixed(6)}</td>
                  <td className='px-3 py-1.5 text-muted'>{t.exit_reason || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
