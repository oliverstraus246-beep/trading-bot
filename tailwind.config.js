/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        oled: '#080808',
        panel: '#111111',
        border: '#1a1a1a',
        green: { DEFAULT: '#00ff88', dim: '#00cc6a' },
        red: { DEFAULT: '#ff4444', dim: '#cc3333' },
        blue: { DEFAULT: '#4488ff', dim: '#3366cc' },
        yellow: { DEFAULT: '#ffaa00', dim: '#cc8800' },
        muted: '#888888',
      },
      fontFamily: { mono: ['JetBrains Mono', 'Fira Code', 'monospace'] },
    },
  },
  plugins: [],
}
