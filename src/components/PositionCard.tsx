import type { CurrentPosition, ActiveSession } from '../types'

function fmt(n: number | null | undefined) {
  if (n == null) return '—'
  return '$' + n.toLocaleString()
}

interface Props {
  position: CurrentPosition | null
  session: ActiveSession | null
  portfolioValue: number | null
  pnlPct: number | null
}

export default function PositionCard({ position }: Props) {
  if (!position) {
    return (
      <div className='bg-panel border border-border rounded p-4'>
        <span className='text-xs text-muted font-mono'>NO OPEN POSITION</span>
      </div>
    )
  }
  const pnl = position.unrealized_pnl_pct
  const pnlColor = pnl != null ? (pnl >= 0 ? 'text-green' : 'text-red') : 'text-muted'
  return (
    <div className='bg-panel border border-border rounded p-4'>
      <div className='flex items-center justify-between mb-2'>
        <span className='text-xs text-muted font-mono'>POSITION</span>
        <span className='text-xs font-mono text-green'>{position.pair} {position.side.toUpperCase()}</span>
      </div>
      <div className='grid grid-cols-2 gap-x-6 gap-y-1 text-xs font-mono'>
        <div className='flex justify-between'>
          <span className='text-muted'>Entry</span>
          <span>{fmt(position.entry_price)}</span>
        </div>
        <div className='flex justify-between'>
          <span className='text-muted'>Amount</span>
          <span>{position.amount.toFixed(6)}</span>
        </div>
        {pnl != null && (
          <div className='flex justify-between'>
            <span className='text-muted'>PnL</span>
            <span className={pnlColor}>{pnl >= 0 ? '+' : ''}{(pnl * 100).toFixed(2)}%</span>
          </div>
        )}
        {position.trailing_stop_price != null && (
          <div className='flex justify-between'>
            <span className='text-muted'>Stop</span>
            <span className='text-yellow'>{fmt(position.trailing_stop_price)}</span>
          </div>
        )}
      </div>
      {position.partial_exit_taken && (
        <div className='mt-2 text-xs font-mono text-yellow'>50% partial exit taken</div>
      )}
    </div>
  )
}
