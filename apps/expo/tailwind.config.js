/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // RuneChronicle brand palette
        // Using function syntax so Tailwind outputs rgba() instead of CSS Level 4
        // rgb(r g b / var(--tw-opacity)) — the CSS var format breaks react-native-css-interop.
        parchment: ({ opacityValue }) =>
          opacityValue !== undefined ? `rgba(245,230,200,${opacityValue})` : 'rgba(245,230,200,1)',
        ink: ({ opacityValue }) =>
          opacityValue !== undefined ? `rgba(26,10,46,${opacityValue})` : 'rgba(26,10,46,1)',
        crimson: ({ opacityValue }) =>
          opacityValue !== undefined ? `rgba(139,26,26,${opacityValue})` : 'rgba(139,26,26,1)',
        gold: ({ opacityValue }) =>
          opacityValue !== undefined ? `rgba(201,168,76,${opacityValue})` : 'rgba(201,168,76,1)',
        arcane: ({ opacityValue }) =>
          opacityValue !== undefined ? `rgba(107,33,168,${opacityValue})` : 'rgba(107,33,168,1)',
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
  // Disable Tailwind's opacity plugins so custom color classes output a plain
  // color value (e.g. color:rgba(245,230,200,1)) instead of the CSS-variable
  // form (color:rgba(245,230,200,var(--tw-text-opacity,1))). The CSS-variable
  // form cannot be resolved by react-native-css-interop at runtime, which
  // causes custom text/bg/border colors to silently fall back to defaults.
  // Opacity *variants* (text-parchment/60 etc.) use Tailwind's newer hex-alpha
  // mechanism and are unaffected by disabling these plugins.
  corePlugins: {
    textOpacity: false,
    backgroundOpacity: false,
    borderOpacity: false,
    divideOpacity: false,
    ringOpacity: false,
    placeholderOpacity: false,
  },
  plugins: [],
}
