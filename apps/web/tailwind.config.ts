import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        gold: { DEFAULT: 'rgb(var(--gold) / <alpha-value>)', light: 'rgb(var(--gold-light) / <alpha-value>)', dark: 'rgb(var(--gold) / <alpha-value>)' },
        rune: { DEFAULT: 'rgb(var(--bg) / <alpha-value>)', surface: 'rgb(var(--surface) / <alpha-value>)', border: 'rgb(var(--border) / <alpha-value>)' },
        amber: { 50: 'rgb(var(--text) / <alpha-value>)', 100: 'rgb(var(--text) / <alpha-value>)', 200: 'rgb(var(--text-muted) / <alpha-value>)', 300: 'rgb(var(--text-muted) / <alpha-value>)' },
        muted: 'rgb(var(--text-muted) / <alpha-value>)',
        brand: 'rgb(var(--primary) / <alpha-value>)',
        danger: 'rgb(var(--danger) / <alpha-value>)',
        success: '#26704D',
      },
      fontFamily: {
        display: ['Georgia', 'serif'],
        body:    ['system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
