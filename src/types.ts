export type BotMode = 'paper' | 'live'
export type SessionStatus = 'active' | 'paused' | 'halted' | 'completed'

export interface ActiveSession {
  id: number
  budget_usdt: number
  started_at: number
  status: SessionStatus
  realized_pnl: number
  peak_value: number | null
}

export interface CurrentPosition {
  pair: string
  side: string
  amount: number
  entry_price: number
  entry_time: number | null
  high_since_entry: number | null
  trailing_stop_pct: number | null
  trailing_stop_price: number | null
  partial_exit_taken: boolean
  unrealized_pnl: number | null
  unrealized_pnl_pct: number | null
}

export interface BotStatus {
  bot_running: boolean
  mode: BotMode
  active_session: ActiveSession | null
  current_position: CurrentPosition | null
  portfolio_value: number | null
  pnl_pct: number | null
  trailing_stop_price: number | null
  kill_switch_halted: boolean
  last_run_at: number | null
}

export interface Trade {
  id: number
  session_id: number
  pair: string
  side: string
  amount: number
  price: number
  filled_price: number | null
  pnl: number | null
  status: string
  order_id: string | null
  strategy: string | null
  is_partial_exit: boolean
  exit_reason: string | null
  created_at: number
  filled_at: number | null
}

export interface TradingSession {
  id: number
  started_at: number | null
  ended_at: number | null
  budget_usdt: number | null
  profit_target_pct: number | null
  realized_pnl: number | null
  status: string
  exit_reason: string | null
  peak_value: number | null
}

export interface OHLCVPoint {
  timestamp: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface PerformanceStats {
  sharpe_ratio: number | null
  cagr: number | null
  max_drawdown: number | null
  win_rate: number | null
  total_return: number | null
  benchmark_return: number | null
  total_trades: number
  avg_hold_days: number | null
}

export interface AppSettings {
  vpsHost: string
  apiKey: string
  discordWebhook: string
}
