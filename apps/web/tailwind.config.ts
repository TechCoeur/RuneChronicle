import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        gold:    { DEFAULT: '#C9A84C', light: '#E8C96A', dark: '#9A7A35' },
        rune:    { DEFAULT: '#1A1209', surface: '#221A0D', border: '#3D2F14' },
        muted:   '#8A7A5A',
        danger:  '#B94040',
        success: '#4A8C4A',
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
