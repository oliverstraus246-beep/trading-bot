import axios from 'axios'

const SETTINGS_KEY = 'trading_bot_settings'

function getSettings() {
  try {
    return JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}')
  } catch {
    return {}
  }
}

function client() {
  const s = getSettings()
  const host = s.vpsHost || 'http://localhost:8000'
  const key = s.apiKey || ''
  return axios.create({
    baseURL: host,
    headers: key ? { Authorization: 'Bearer ' + key } : {},
    timeout: 10000,
  })
}

export const api = {
  getStatus: () => client().get('/api/status').then(r => r.data),
  start: (budget: number, profitTarget?: number) =>
    client().post('/api/start', { budget_usdt: budget, profit_target_pct: profitTarget ?? null }).then(r => r.data),
  stop: () => client().post('/api/stop').then(r => r.data),
  resume: () => client().post('/api/resume').then(r => r.data),
  emergencyExit: () => client().post('/api/emergency_exit').then(r => r.data),
  clearHalt: () => client().post('/api/clear_halt').then(r => r.data),
  getTrades: (limit = 100) => client().get('/api/trades?limit=' + limit).then(r => r.data),
  getSessions: () => client().get('/api/sessions').then(r => r.data),
  getPerformance: () => client().get('/api/performance').then(r => r.data),
  getOhlcv: (days = 90) => client().get('/api/ohlcv?days=' + days).then(r => r.data),
  setMode: (mode: string) => client().post('/api/set_mode', { mode }).then(r => r.data),
}

export { SETTINGS_KEY, getSettings }
