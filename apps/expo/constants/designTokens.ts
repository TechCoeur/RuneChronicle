/**
 * RuneChronicle — Theme foundations
 * 4 Themes: arcane | gothic | parchment | heroic
 * Each theme defines: colors, gradients, buttons, shadows, borders, logo, typography
 */

export const DESIGN_TOKENS = {

  // ────────────────────────────────────────────────────────
  //  🔮 ARCANE & MYSTICAL
  // ────────────────────────────────────────────────────────
  arcane: {
    name: 'Arcane', emoji: '🔮',
    appTitle: 'RuneChronicle', appSub: 'Roll the dice. Write your legend.',
    headerLine: 'ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ', dividerGlyph: '✦',
    floatingSymbols: 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ',

    colors: {
      bg: '#07050f',          bgDeep: '#03020a',
      surface: '#13102a',     panel: '#1a1535',
      panelAlt: '#201848',    overlay: 'rgba(7,5,15,0.88)',
      border: '#2e1f5e',      borderHover: '#6b21d6',
      borderGlow: '#8b40e8',
      primary: '#6b21d6',     primaryHover: '#5a1ab8',  primaryPress: '#4a12a0',
      secondary: '#8b40e8',   accent: '#b87cff',        gem: '#d4aaff',
      text: '#e2d9f3',        textMuted: '#7a6e90',     textFaint: '#3a2e58',
      textInverse: '#ffffff',
      gold: '#c9862a',        goldMid: '#e8a83a',       goldLight: '#ffd070',
      danger: '#b82020',      success: '#22c55e',       warning: '#e8a83a',
      glowPrimary: 'rgba(107,33,214,0.45)',
      glowAccent:  'rgba(184,124,255,0.35)',
      glowGold:    'rgba(232,168,58,0.40)',
    },

    gradients: {
      titleText:    ['#d4aaff', '#ffd070', '#b87cff'],
      panelFill:    ['#1a1535', '#0d0a1a'],
      bgRadial1: '#2d1065',   bgRadial2: '#1e0a4a',   bgBase: '#07050f',
      btnPrimary:   ['#5a1ab8', '#7c2ee0'],
      btnSecondary: ['#1e1040', '#160b30'],
      btnDanger:    ['#7a1010', '#a82020'],
      btnGold:      ['#8a5010', '#b87520'],
      logoBg:       ['#1a0840', '#2d1065', '#07050f'],
    },

    shadows: {
      panel:   { shadowColor: '#6b21d6', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.28, shadowRadius: 24, elevation: 12 },
      btnMain: { shadowColor: '#8b40e8', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.55, shadowRadius: 14, elevation: 8 },
      btnGold: { shadowColor: '#e8a83a', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.45, shadowRadius: 12, elevation: 8 },
      logo:    { shadowColor: '#b87cff', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.85, shadowRadius: 32, elevation: 20 },
    },

    borders: { sm: 8, md: 12, lg: 16, xl: 24, full: 999, thin: 1, mid: 1.5, thick: 2 },

    buttons: {
      primary:   { bg: ['#5a1ab8','#7c2ee0'], border: '#8b40e8', text: '#ffffff',   icon: '#e8d5ff', glow: 'rgba(107,33,214,0.55)', pressedBg: ['#4a12a0','#6b21d6'], disabledBg: '#2d1558', disabledText: '#5b4a8a' },
      secondary: { bg: ['#1e1040','#160b30'], border: '#4a2a8a', text: '#b87cff',   icon: '#8b40e8', glow: 'rgba(74,42,138,0.30)', pressedBg: ['#2d1565','#1a0b38'], disabledBg: '#0f0820', disabledText: '#3d2a5e' },
      danger:    { bg: ['#7a1010','#a82020'], border: '#c03030', text: '#ffd8d8',   icon: '#fca5a5', glow: 'rgba(184,32,32,0.45)', pressedBg: ['#6b0d0d','#8a1818'], disabledBg: '#2d0a0a', disabledText: '#7a3030' },
      gold:      { bg: ['#8a5010','#b87520'], border: '#e8a83a', text: '#fff8e0',   icon: '#ffd070', glow: 'rgba(232,168,58,0.50)', pressedBg: ['#7a4008','#9a6010'], disabledBg: '#2a1a05', disabledText: '#5a3010' },
      ghost:     { bg: ['transparent','transparent'], border: '#2e1f5e', text: '#7a6e90', icon: '#7a6e90', glow: 'transparent', pressedBg: ['rgba(107,33,214,0.10)','rgba(107,33,214,0.10)'], disabledBg: 'transparent', disabledText: '#3d2a5e' },
    },

    logo: { outerRing: '#4a2a8a', innerRing: '#6b21d6', centerGem: '#d4aaff', runeColor: '#8b40e8', bgFill: '#07050f', shimmer: '#b87cff' },

    fonts: {
      display:  { family: 'CinzelDecorative_900Black', size: 32, weight: '900', letterSpacing: 3 },
      heading:  { family: 'CinzelDecorative_700Bold',  size: 20, weight: '700', letterSpacing: 2 },
      title:    { family: 'Cinzel_600SemiBold',        size: 15, weight: '600', letterSpacing: 1 },
      body:     { family: 'IMFellEnglish_400Regular',  size: 14, weight: '400', letterSpacing: 0 },
      caption:  { family: 'Cinzel_400Regular',         size: 10, weight: '400', letterSpacing: 3 },
      btn:      { family: 'Cinzel_700Bold',            size: 13, weight: '700', letterSpacing: 1.5 },
      rune:     { family: 'serif',                     size: 16, weight: '400', letterSpacing: 8 },
    },
  },

  // ────────────────────────────────────────────────────────
  //  🩸 DARK & GOTHIC
  // ────────────────────────────────────────────────────────
  gothic: {
    name: 'Gothic', emoji: '🩸',
    appTitle: 'RuneChronicle', appSub: 'Roll the dice. Write your legend.',
    headerLine: '† ☠ ✝ ☠ †', dividerGlyph: '☠',
    floatingSymbols: '†‡✝☠⚰⛧✠☽⚔',

    colors: {
      bg: '#080608',          bgDeep: '#030203',
      surface: '#130a0a',     panel: '#1a0d0d',
      panelAlt: '#220f0f',    overlay: 'rgba(8,6,8,0.90)',
      border: '#4a1010',      borderHover: '#991b1b',   borderGlow: '#dc2626',
      primary: '#991b1b',     primaryHover: '#7f1d1d',  primaryPress: '#6b0d0d',
      secondary: '#dc2626',   accent: '#f87171',        gem: '#fecaca',
      text: '#f3e8e8',        textMuted: '#9a7070',     textFaint: '#4a2020',
      textInverse: '#ffffff',
      gold: '#d97706',        goldMid: '#f59e0b',       goldLight: '#fcd34d',
      danger: '#ef4444',      success: '#22c55e',       warning: '#f59e0b',
      glowPrimary: 'rgba(153,27,27,0.50)',
      glowAccent:  'rgba(248,113,113,0.35)',
      glowGold:    'rgba(245,158,11,0.40)',
    },

    gradients: {
      titleText:    ['#fecaca', '#dc2626', '#fcd34d'],
      panelFill:    ['#1a0d0d', '#100808'],
      bgRadial1: '#3b0a0a',   bgRadial2: '#1a0505',   bgBase: '#080608',
      btnPrimary:   ['#7a1010','#a82020'],
      btnSecondary: ['#1a0808','#100505'],
      btnDanger:    ['#dc2626','#b91c1c'],
      btnGold:      ['#92400e','#b45309'],
      logoBg:       ['#1a0505','#3b0a0a','#080608'],
    },

    shadows: {
      panel:   { shadowColor: '#dc2626', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.22, shadowRadius: 24, elevation: 12 },
      btnMain: { shadowColor: '#ef4444', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.50, shadowRadius: 14, elevation: 8 },
      btnGold: { shadowColor: '#f59e0b', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.45, shadowRadius: 12, elevation: 8 },
      logo:    { shadowColor: '#f87171', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.80, shadowRadius: 28, elevation: 20 },
    },

    borders: { sm: 6, md: 10, lg: 14, xl: 20, full: 999, thin: 1, mid: 1.5, thick: 2 },

    buttons: {
      primary:   { bg: ['#7a1010','#a82020'], border: '#dc2626', text: '#ffd8d8', icon: '#fca5a5', glow: 'rgba(153,27,27,0.50)', pressedBg: ['#6b0d0d','#8a1818'], disabledBg: '#2d0a0a', disabledText: '#7a3030' },
      secondary: { bg: ['#1a0808','#100505'], border: '#4a1010', text: '#f87171', icon: '#dc2626', glow: 'rgba(74,16,16,0.30)', pressedBg: ['#280c0c','#180606'], disabledBg: '#0a0303', disabledText: '#4a2020' },
      danger:    { bg: ['#dc2626','#b91c1c'], border: '#ef4444', text: '#fff1f2', icon: '#fecaca', glow: 'rgba(239,68,68,0.55)', pressedBg: ['#b91c1c','#991b1b'], disabledBg: '#3b0a0a', disabledText: '#7a3030' },
      gold:      { bg: ['#92400e','#b45309'], border: '#f59e0b', text: '#fef3c7', icon: '#fcd34d', glow: 'rgba(245,158,11,0.50)', pressedBg: ['#78350f','#92400e'], disabledBg: '#2a1a05', disabledText: '#5a3010' },
      ghost:     { bg: ['transparent','transparent'], border: '#4a1010', text: '#9a7070', icon: '#9a7070', glow: 'transparent', pressedBg: ['rgba(153,27,27,0.10)','rgba(153,27,27,0.10)'], disabledBg: 'transparent', disabledText: '#3d1515' },
    },

    logo: { outerRing: '#7a1a1a', innerRing: '#991b1b', centerGem: '#fecaca', runeColor: '#dc2626', bgFill: '#080608', shimmer: '#f87171' },

    fonts: {
      display:  { family: 'MedievalSharp_400Regular',  size: 34, weight: '400', letterSpacing: 2 },
      heading:  { family: 'SortsMillGoudy_400Regular', size: 20, weight: '700', letterSpacing: 1 },
      title:    { family: 'SortsMillGoudy_400Regular', size: 15, weight: '700', letterSpacing: 0.5 },
      body:     { family: 'SortsMillGoudy_400Regular', size: 14, weight: '400', letterSpacing: 0 },
      caption:  { family: 'SortsMillGoudy_400Regular', size: 10, weight: '400', letterSpacing: 3 },
      btn:      { family: 'SortsMillGoudy_400Regular', size: 13, weight: '700', letterSpacing: 1 },
      rune:     { family: 'serif',              size: 14, weight: '400', letterSpacing: 6 },
    },
  },

  // ────────────────────────────────────────────────────────
  //  📜 ANCIENT PARCHMENT
  // ────────────────────────────────────────────────────────
  parchment: {
    name: 'Parchment', emoji: '📜',
    appTitle: 'RuneChronicle', appSub: 'Roll the dice. Write your legend.',
    headerLine: '⚜ ❧ ⚜ ❧ ⚜', dividerGlyph: '⚜',
    floatingSymbols: '✦❧⚜❦☙✿❀⁂※✵',

    colors: {
      bg: '#2a1f0e',          bgDeep: '#1a1208',
      surface: '#f5e6c8',     panel: '#f0ddb0',
      panelAlt: '#e8d49a',    overlay: 'rgba(42,31,14,0.88)',
      border: '#8b6914',      borderHover: '#c4922a',   borderGlow: '#d4a017',
      primary: '#7c4f0a',     primaryHover: '#6b3f08',  primaryPress: '#5a3206',
      secondary: '#a0621a',   accent: '#c4922a',        gem: '#3d1f00',
      text: '#2c1a04',        textMuted: '#6b4a1a',     textFaint: '#b09060',
      textInverse: '#f5e6c8',
      gold: '#8b5e0a',        goldMid: '#c4922a',       goldLight: '#d4a017',
      danger: '#8b1a1a',      success: '#2d5a1a',       warning: '#8b6914',
      glowPrimary: 'rgba(124,79,10,0.40)',
      glowAccent:  'rgba(196,146,42,0.35)',
      glowGold:    'rgba(212,160,23,0.45)',
    },

    gradients: {
      titleText:    ['#3d1f00', '#7c4f0a', '#c4922a'],
      panelFill:    ['#f5e6c8', '#ede0b5'],
      bgRadial1: '#4a3418',   bgRadial2: '#3a2a12',   bgBase: '#2a1f0e',
      btnPrimary:   ['#7c4f0a','#9a6518'],
      btnSecondary: ['#e8d5a8','#ddc89a'],
      btnDanger:    ['#8b1a1a','#6b0d0d'],
      btnGold:      ['#a07818','#c4922a'],
      logoBg:       ['#f5e6c8','#ddc89a','#c4a870'],
    },

    shadows: {
      panel:   { shadowColor: '#7c4f0a', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.22, shadowRadius: 20, elevation: 10 },
      btnMain: { shadowColor: '#8b5e0a', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.40, shadowRadius: 10, elevation: 6 },
      btnGold: { shadowColor: '#c4922a', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.45, shadowRadius: 10, elevation: 6 },
      logo:    { shadowColor: '#c4922a', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.65, shadowRadius: 24, elevation: 18 },
    },

    borders: { sm: 4, md: 8, lg: 12, xl: 18, full: 999, thin: 1, mid: 1.5, thick: 2 },

    buttons: {
      primary:   { bg: ['#7c4f0a','#9a6518'], border: '#c4922a', text: '#f5e6c8', icon: '#fde68a', glow: 'rgba(139,94,10,0.45)', pressedBg: ['#6b3f08','#7c4f0a'], disabledBg: '#c8b080', disabledText: '#8a7050' },
      secondary: { bg: ['#e8d5a8','#ddc89a'], border: '#8b6914', text: '#3d2006', icon: '#5a3206', glow: 'rgba(139,105,20,0.25)', pressedBg: ['#ddc89a','#d0ba88'], disabledBg: '#d8c8a0', disabledText: '#9a8860' },
      danger:    { bg: ['#8b1a1a','#6b0d0d'], border: '#b91c1c', text: '#fde8e8', icon: '#fca5a5', glow: 'rgba(139,26,26,0.42)', pressedBg: ['#6b0d0d','#4a0808'], disabledBg: '#c09090', disabledText: '#8a5050' },
      gold:      { bg: ['#a07818','#c4922a'], border: '#d4a017', text: '#1a0a00', icon: '#1a0a00', glow: 'rgba(196,146,42,0.50)', pressedBg: ['#8a6010','#a07818'], disabledBg: '#c8b080', disabledText: '#7a6030' },
      ghost:     { bg: ['transparent','transparent'], border: '#8b6914', text: '#6b4a1a', icon: '#8b6914', glow: 'transparent', pressedBg: ['rgba(139,94,10,0.08)','rgba(139,94,10,0.08)'], disabledBg: 'transparent', disabledText: '#b09060' },
    },

    logo: { outerRing: '#8b6914', innerRing: '#c4922a', centerGem: '#3d1f00', runeColor: '#7c4f0a', bgFill: '#f5e6c8', shimmer: '#d4a017' },

    fonts: {
      display:  { family: 'AlmendraDisplay_400Regular', size: 30, weight: '800', letterSpacing: 2 },
      heading:  { family: 'Almendra_700Bold',           size: 19, weight: '700', letterSpacing: 1 },
      title:    { family: 'Almendra_700Bold',           size: 15, weight: '700', letterSpacing: 0.5 },
      body:     { family: 'Almendra_400Regular',        size: 14, weight: '400', letterSpacing: 0 },
      caption:  { family: 'Almendra_400Regular',        size: 10, weight: '400', letterSpacing: 3 },
      btn:      { family: 'Almendra_700Bold',           size: 13, weight: '700', letterSpacing: 1 },
      rune:     { family: 'serif',            size: 14, weight: '400', letterSpacing: 6 },
    },
  },

  // ────────────────────────────────────────────────────────
  //  ⚔️ HEROIC & EPIC
  // ────────────────────────────────────────────────────────
  heroic: {
    name: 'Heroic', emoji: '⚔️',
    appTitle: 'RuneChronicle', appSub: 'Roll the dice. Write your legend.',
    headerLine: '⚔ ⚜ 🛡 ⚜ ⚔', dividerGlyph: '⚜',
    floatingSymbols: '⚔🛡⚜🏰⚡🌟✦❋',

    colors: {
      bg: '#060d1f',          bgDeep: '#020610',
      surface: '#0d1a35',     panel: '#132040',
      panelAlt: '#182848',    overlay: 'rgba(6,13,31,0.90)',
      border: '#1a3a6e',      borderHover: '#2a6aaa',   borderGlow: '#3b82f6',
      primary: '#1d4ed8',     primaryHover: '#1e40af',  primaryPress: '#1e3a8a',
      secondary: '#3b82f6',   accent: '#93c5fd',        gem: '#bfdbfe',
      text: '#e8f0ff',        textMuted: '#6a85b5',     textFaint: '#2a3a5e',
      textInverse: '#ffffff',
      gold: '#d97706',        goldMid: '#f59e0b',       goldLight: '#fcd34d',
      danger: '#ef4444',      success: '#22c55e',       warning: '#f59e0b',
      glowPrimary: 'rgba(29,78,216,0.48)',
      glowAccent:  'rgba(59,130,246,0.38)',
      glowGold:    'rgba(249,168,37,0.45)',
    },

    gradients: {
      titleText:    ['#bfdbfe', '#fcd34d', '#93c5fd'],
      panelFill:    ['#132040', '#091228'],
      bgRadial1: '#0f2a5e',   bgRadial2: '#0a1535',   bgBase: '#060d1f',
      btnPrimary:   ['#1d4ed8','#1e3a8a'],
      btnSecondary: ['#0d1a35','#091228'],
      btnDanger:    ['#991b1b','#7f1d1d'],
      btnGold:      ['#92400e','#b45309'],
      logoBg:       ['#0a1535','#0f2a5e','#060d1f'],
    },

    shadows: {
      panel:   { shadowColor: '#1d4ed8', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 24, elevation: 12 },
      btnMain: { shadowColor: '#3b82f6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.50, shadowRadius: 14, elevation: 8 },
      btnGold: { shadowColor: '#f59e0b', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.48, shadowRadius: 12, elevation: 8 },
      logo:    { shadowColor: '#93c5fd', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.80, shadowRadius: 30, elevation: 20 },
    },

    borders: { sm: 8, md: 12, lg: 16, xl: 24, full: 999, thin: 1, mid: 1.5, thick: 2 },

    buttons: {
      primary:   { bg: ['#1d4ed8','#1e3a8a'], border: '#3b82f6', text: '#ffffff', icon: '#bfdbfe', glow: 'rgba(29,78,216,0.55)', pressedBg: ['#1e3a8a','#1e3270'], disabledBg: '#0d1a35', disabledText: '#2a3a5e' },
      secondary: { bg: ['#0d1a35','#091228'], border: '#1a3a6e', text: '#93c5fd', icon: '#3b82f6', glow: 'rgba(26,58,110,0.30)', pressedBg: ['#132040','#0d1a35'], disabledBg: '#060d1f', disabledText: '#1a2a4e' },
      danger:    { bg: ['#991b1b','#7f1d1d'], border: '#dc2626', text: '#fecaca', icon: '#fca5a5', glow: 'rgba(153,27,27,0.50)', pressedBg: ['#7f1d1d','#6b0d0d'], disabledBg: '#1a0505', disabledText: '#4a2020' },
      gold:      { bg: ['#92400e','#b45309'], border: '#f59e0b', text: '#fef3c7', icon: '#fcd34d', glow: 'rgba(245,158,11,0.55)', pressedBg: ['#78350f','#92400e'], disabledBg: '#1a1005', disabledText: '#3a2a10' },
      ghost:     { bg: ['transparent','transparent'], border: '#1a3a6e', text: '#6a85b5', icon: '#6a85b5', glow: 'transparent', pressedBg: ['rgba(29,78,216,0.10)','rgba(29,78,216,0.10)'], disabledBg: 'transparent', disabledText: '#1a2a4e' },
    },

    logo: { outerRing: '#1a3a6e', innerRing: '#1d4ed8', centerGem: '#bfdbfe', runeColor: '#3b82f6', bgFill: '#060d1f', shimmer: '#93c5fd' },

    fonts: {
      display:  { family: 'UncialAntiqua_400Regular', size: 32, weight: '900', letterSpacing: 3 },
      heading:  { family: 'Philosopher_700Bold',      size: 20, weight: '700', letterSpacing: 1.5 },
      title:    { family: 'Philosopher_700Bold',      size: 15, weight: '700', letterSpacing: 0.5 },
      body:     { family: 'Philosopher_400Regular',   size: 14, weight: '400', letterSpacing: 0 },
      caption:  { family: 'Philosopher_400Regular',   size: 10, weight: '400', letterSpacing: 3 },
      btn:      { family: 'Philosopher_700Bold',      size: 13, weight: '700', letterSpacing: 1.5 },
      rune:     { family: 'serif',          size: 14, weight: '400', letterSpacing: 6 },
    },
  },
};

// ── SPACING SCALE ──────────────────────────────────────────
export const SPACING = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 };

// ── BUTTON SIZE VARIANTS ───────────────────────────────────
export const BUTTON_SIZES = {
  sm:  { paddingV: 8,  paddingH: 14, fontSize: 12, iconSize: 14, radius: 8,  height: 36 },
  md:  { paddingV: 12, paddingH: 20, fontSize: 13, iconSize: 18, radius: 12, height: 46 },
  lg:  { paddingV: 16, paddingH: 28, fontSize: 15, iconSize: 20, radius: 14, height: 56 },
  xl:  { paddingV: 20, paddingH: 36, fontSize: 17, iconSize: 22, radius: 16, height: 68 },
  fab: { width: 56, height: 56, radius: 999, fontSize: 22, iconSize: 24 },
};

// ── ANIMATION ──────────────────────────────────────────────
export const ANIMATION = {
  pressScale: 0.96,
  pressOpacity: 0.85,
  duration: 150,
  spring: { tension: 300, friction: 20 },
};
