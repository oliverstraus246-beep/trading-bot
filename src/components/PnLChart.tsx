import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import type { Trade } from '../types'

interface Props { trades: Trade[] }

function buildEquity(trades: Trade[]) {
  const buys = trades.filter(t => t.side === 'buy' && t.filled_at)
  if (!buys.length) return []
  const budget = buys[0].price * buys[0].amount
  if (!budget) return []
  let val = budget
  const pts: { date: string; value: number }[] = [{ date: 'Start', value: 100 }]
  const sorted = [...trades].sort((a, b) => (a.filled_at ?? 0) - (b.filled_at ?? 0))
  for (const t of sorted) {
    if (t.side === 'sell' && t.pnl != null && t.filled_at) {
      val += t.pnl
      pts.push({
        date: new Date(t.filled_at * 1000).toLocaleDateString(),
        value: parseFloat(((val / budget) * 100).toFixed(2))
      })
    }
  }
  return pts
}

export default function PnLChart({ trades }: Props) {
  const data = buildEquity(trades)
  if (!data.length) {
    return (
      <div className='bg-panel border border-border rounded p-4 flex items-center justify-center h-32'>
        <span className='text-muted text-xs font-mono'>No trade history yet</span>
      </div>
    )
  }
  return (
    <div className='bg-panel border border-border rounded p-4'>
      <div className='text-xs text-muted font-mono mb-2'>EQUITY CURVE (indexed 100)</div>
      <div style={{ height: 150 }}>
        <ResponsiveContainer width='100%' height='100%'>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray='3 3' stroke='#1a1a1a' />
            <XAxis dataKey='date' tick={{ fill: '#555', fontSize: 9 }} />
            <YAxis tick={{ fill: '#555', fontSize: 9 }} domain={['auto', 'auto']} />
            <Tooltip contentStyle={{ background: '#111', border: '1px solid #1a1a1a', color: '#e5e7eb', fontSize: 11 }} />
            <Line type='monotone' dataKey='value' stroke='#00ff88' dot={false} strokeWidth={1.5} name='Portfolio' />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
