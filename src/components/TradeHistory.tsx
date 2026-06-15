import { useState, useEffect } from 'react'
import type { Trade } from '../types'
import { api } from '../api'

function fmt(n: number | null | undefined) {
  if (n == null) return '—'
  return '$' + n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export default function TradeHistory() {
  const [trades, setTrades] = useState<Trade[]>([])
  const [filter, setFilter] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.getTrades(200).then(setTrades).catch(() => {}).finally(() => setLoading(false))
  }, [])

  function exportCsv() {
    const NL = String.fromCharCode(10)
    const cols = ['Date', 'Side', 'Pair', 'Amount', 'Price', 'Filled Price', 'PnL', 'Exit Reason']
    const rows = trades.map(t => [
      t.filled_at ? new Date(t.filled_at * 1000).toISOString() : '',
      t.side, t.pair, t.amount, t.price,
      t.filled_price ?? t.price,
      t.pnl ?? '',
      t.exit_reason || ''
    ].join(','))
    const blob = new Blob([[cols.join(','), ...rows].join(NL)], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = 'trades.csv'; a.click()
    URL.revokeObjectURL(url)
  }

  const filtered = filter
    ? trades.filter(t => t.filled_at && new Date(t.filled_at * 1000).toISOString().startsWith(filter))
    : trades

  return (
    <div className='p-4 space-y-3'>
      <div className='flex items-center justify-between flex-wrap gap-2'>
        <span className='text-xs text-muted font-mono'>TRADE HISTORY ({filtered.length})</span>
        <div className='flex items-center gap-2'>
          <input type='date' value={filter} onChange={e => setFilter(e.target.value)}
            className='bg-oled border border-border rounded px-2 py-1 text-xs font-mono text-gray-200 focus:outline-none focus:border-green' />
          {filter && (
            <button onClick={() => setFilter('')} className='text-xs text-muted hover:text-gray-300 font-mono'>Clear</button>
          )}
          <button onClick={exportCsv}
            className='px-3 py-1 border border-border text-xs font-mono text-gray-400 hover:border-gray-400 rounded'>
            Export CSV
          </button>
        </div>
      </div>
      {loading ? (
        <p className='text-sm text-muted font-mono'>Loading...</p>
      ) : filtered.length === 0 ? (
        <p className='text-sm text-muted font-mono'>No trades found</p>
      ) : (
        <div className='overflow-x-auto'>
          <table className='w-full text-xs font-mono'>
            <thead>
              <tr className='border-b border-border'>
                {['Date', 'Side', 'Pair', 'Amount', 'Price', 'Filled', 'PnL', 'Reason'].map(h => (
                  <th key={h} className='px-3 py-2 text-left text-muted whitespace-nowrap'>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => {
                const pnlCol = t.pnl != null ? (t.pnl >= 0 ? 'text-green' : 'text-red') : 'text-muted'
                return (
                  <tr key={t.id} className='border-b border-border hover:bg-panel'>
                    <td className='px-3 py-1.5 text-muted whitespace-nowrap'>
                      {t.filled_at ? new Date(t.filled_at * 1000).toLocaleDateString() : '—'}
                    </td>
                    <td className={'px-3 py-1.5 ' + (t.side === 'buy' ? 'text-green' : 'text-red')}>{t.side.toUpperCase()}</td>
                    <td className='px-3 py-1.5'>{t.pair}</td>
                    <td className='px-3 py-1.5'>{t.amount.toFixed(6)}</td>
                    <td className='px-3 py-1.5'>{fmt(t.price)}</td>
                    <td className='px-3 py-1.5'>{fmt(t.filled_price ?? t.price)}</td>
                    <td className={'px-3 py-1.5 ' + pnlCol}>
                      {t.pnl != null ? (t.pnl >= 0 ? '+' : '') + t.pnl.toFixed(2) : '—'}
                    </td>
                    <td className='px-3 py-1.5 text-muted'>{t.exit_reason || '—'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
