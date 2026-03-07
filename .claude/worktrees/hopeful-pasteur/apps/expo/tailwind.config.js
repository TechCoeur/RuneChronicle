/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // RuneChronicle brand palette
        parchment: '#f5e6c8',
        ink: '#1a0a2e',
        crimson: '#8b1a1a',
        gold: '#c9a84c',
        arcane: '#6b21a8',
        // Status colors
        status: {
          draft: '#6B7280',
          active: '#10B981',
          paused: '#F59E0B',
          ended: '#EF4444',
          archived: '#8B5CF6',
        },
      },
      fontFamily: {
        serif: ['Georgia', 'serif'],
        sans: ['System', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
