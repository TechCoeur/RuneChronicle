/**
 * ============================================================
 *  ARCANE CODEX — Design Token System
 *  Drop-in for Expo (React Native + Web)
 *  Each theme drives: buttons, backgrounds, logo, typography
 * ============================================================
 */

export const DESIGN_TOKENS = {
  // ─── ARCANE & MYSTICAL ────────────────────────────────────
  arcane: {
    name: 'Arcane',
    emoji: '🔮',
    appTitle: 'Arcane Codex',
    appSub: 'Tome of the Adventurer',
    headerLine: 'ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ',
    dividerGlyph: '✦',
    floatingSymbols: 'ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ',

    colors: {
      // Surfaces
      bg:          '#0a0612',
      bgDeep:      '#06030d',
      panel:       '#140d24',
      panelAlt:    '#1a1030',
      overlay:     'rgba(10,6,18,0.85)',
      // Borders
      border:      '#3a1f6e',
      borderHover: '#7c3aed',
      borderGlow:  '#a855f7',
      // Brand
      primary:     '#7c3aed',
      primaryHover:'#6d28d9',
      primaryPress:'#5b21b6',
      secondary:   '#a855f7',
      accent:      '#c084fc',
      gem:         '#e879f9',
      // Text
      text:        '#e2d9f3',
      textMuted:   '#8b7aaa',
      textFaint:   '#4a3a6e',
      textInverse: '#ffffff',
      // Semantic
      gold:        '#fbbf24',
      goldDeep:    '#d97706',
      danger:      '#ef4444',
      success:     '#22c55e',
      warning:     '#f59e0b',
      // Glow
      glowPrimary: 'rgba(124,58,237,0.45)',
      glowAccent:  'rgba(217,70,239,0.35)',
      glowGold:    'rgba(251,191,36,0.35)',
    },

    gradients: {
      titleText:    ['#c084fc', '#fbbf24', '#e879f9'],
      panelFill:    ['#1a1030', '#110920'],
      bgRadial1:    '#2d1065',
      bgRadial2:    '#1e0a4a',
      bgBase:       '#0a0612',
      btnPrimary:   ['#7c3aed', '#6d28d9'],
      btnSecondary: ['#3b1f6e', '#2d1558'],
      btnDanger:    ['#991b1b', '#7f1d1d'],
      btnGold:      ['#d97706', '#b45309'],
      logoBg:       ['#1a0840', '#2d1065', '#0a0612'],
    },

    shadows: {
      panel:   { shadowColor: '#7c3aed', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 24, elevation: 12 },
      btnPrimary: { shadowColor: '#a855f7', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 12, elevation: 8 },
      btnGold:    { shadowColor: '#fbbf24', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 8 },
      logo:    { shadowColor: '#c084fc', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 30, elevation: 20 },
    },

    borders: {
      radiusSm:  8,
      radiusMd:  12,
      radiusLg:  16,
      radiusXl:  24,
      radiusFull: 999,
      widthSm:   1,
      widthMd:   1.5,
      widthLg:   2,
    },

    // Button visual style per variant
    buttons: {
      primary: {
        background:    ['#7c3aed', '#5b21b6'],
        borderColor:   '#a855f7',
        textColor:     '#ffffff',
        glowColor:     'rgba(124,58,237,0.5)',
        iconColor:     '#e9d5ff',
        pressedBg:     ['#6d28d9', '#4c1d95'],
        disabledBg:    '#2d1558',
        disabledText:  '#5b4a8a',
      },
      secondary: {
        background:    ['#1e1040', '#160b30'],
        borderColor:   '#5b2d9e',
        textColor:     '#c084fc',
        glowColor:     'rgba(92,45,158,0.3)',
        iconColor:     '#a855f7',
        pressedBg:     ['#2d1565', '#1a0b38'],
        disabledBg:    '#0f0820',
        disabledText:  '#3d2a5e',
      },
      danger: {
        background:    ['#7f1d1d', '#991b1b'],
        borderColor:   '#dc2626',
        textColor:     '#fecaca',
        glowColor:     'rgba(239,68,68,0.4)',
        iconColor:     '#fca5a5',
        pressedBg:     ['#6b0d0d', '#7f1d1d'],
        disabledBg:    '#3b0a0a',
        disabledText:  '#7a3030',
      },
      gold: {
        background:    ['#d97706', '#b45309'],
        borderColor:   '#fbbf24',
        textColor:     '#1a0a00',
        glowColor:     'rgba(251,191,36,0.45)',
        iconColor:     '#1a0a00',
        pressedBg:     ['#b45309', '#92400e'],
        disabledBg:    '#3a2a05',
        disabledText:  '#6b5010',
      },
      ghost: {
        background:    ['transparent', 'transparent'],
        borderColor:   '#3a1f6e',
        textColor:     '#8b7aaa',
        glowColor:     'transparent',
        iconColor:     '#8b7aaa',
        pressedBg:     ['rgba(124,58,237,0.1)', 'rgba(124,58,237,0.1)'],
        disabledBg:    'transparent',
        disabledText:  '#3d2a5e',
      },
    },

    logo: {
      outerRing:   '#5b2d9e',
      innerRing:   '#7c3aed',
      centerGem:   '#c084fc',
      runeColor:   '#a855f7',
      bgFill:      '#0a0612',
      shimmer:     '#e879f9',
    },

    typography: {
      display:  { fontFamily: 'serif', fontSize: 36, fontWeight: '900', letterSpacing: 2 },
      heading:  { fontFamily: 'serif', fontSize: 22, fontWeight: '700', letterSpacing: 1 },
      title:    { fontFamily: 'serif', fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },
      body:     { fontFamily: 'serif', fontSize: 14, fontWeight: '400' },
      caption:  { fontFamily: 'serif', fontSize: 11, letterSpacing: 2 },
      btn:      { fontFamily: 'serif', fontSize: 14, fontWeight: '700', letterSpacing: 1 },
      btnSm:    { fontFamily: 'serif', fontSize: 12, fontWeight: '600', letterSpacing: 1 },
    },
  },

  // ─── DARK & GOTHIC ────────────────────────────────────────
  gothic: {
    name: 'Gothic',
    emoji: '🩸',
    appTitle: 'Grimoire of Shadows',
    appSub: 'Chronicle of the Damned',
    headerLine: '† ☠ ✝ ☠ †',
    dividerGlyph: '☠',
    floatingSymbols: '†‡✝☠⚰⛧✠☽⚔',

    colors: {
      bg:          '#080608',
      bgDeep:      '#030203',
      panel:       '#130a0a',
      panelAlt:    '#1a0d0d',
      overlay:     'rgba(8,6,8,0.88)',
      border:      '#4a1010',
      borderHover: '#991b1b',
      borderGlow:  '#dc2626',
      primary:     '#991b1b',
      primaryHover:'#7f1d1d',
      primaryPress:'#6b0d0d',
      secondary:   '#dc2626',
      accent:      '#f87171',
      gem:         '#fca5a5',
      text:        '#f3e8e8',
      textMuted:   '#9a7070',
      textFaint:   '#4a2020',
      textInverse: '#ffffff',
      gold:        '#d97706',
      goldDeep:    '#b45309',
      danger:      '#ef4444',
      success:     '#22c55e',
      warning:     '#f59e0b',
      glowPrimary: 'rgba(153,27,27,0.5)',
      glowAccent:  'rgba(239,68,68,0.35)',
      glowGold:    'rgba(217,119,6,0.35)',
    },

    gradients: {
      titleText:    ['#f87171', '#dc2626', '#fbbf24'],
      panelFill:    ['#1a0d0d', '#100808'],
      bgRadial1:    '#3b0a0a',
      bgRadial2:    '#1a0505',
      bgBase:       '#080608',
      btnPrimary:   ['#991b1b', '#7f1d1d'],
      btnSecondary: ['#2d0a0a', '#1a0505'],
      btnDanger:    ['#dc2626', '#991b1b'],
      btnGold:      ['#d97706', '#b45309'],
      logoBg:       ['#1a0505', '#3b0a0a', '#080608'],
    },

    shadows: {
      panel:      { shadowColor: '#dc2626', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 24, elevation: 12 },
      btnPrimary: { shadowColor: '#ef4444', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.45, shadowRadius: 12, elevation: 8 },
      btnGold:    { shadowColor: '#d97706', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 10, elevation: 8 },
      logo:       { shadowColor: '#f87171', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.7, shadowRadius: 28, elevation: 20 },
    },

    borders: { radiusSm: 6, radiusMd: 10, radiusLg: 14, radiusXl: 20, radiusFull: 999, widthSm: 1, widthMd: 1.5, widthLg: 2 },

    buttons: {
      primary:   { background: ['#991b1b','#7f1d1d'], borderColor: '#dc2626', textColor: '#fecaca', glowColor: 'rgba(153,27,27,0.5)', iconColor: '#fca5a5', pressedBg: ['#7f1d1d','#6b0d0d'], disabledBg: '#2d0a0a', disabledText: '#7a3030' },
      secondary: { background: ['#1a0808','#100505'], borderColor: '#4a1010', textColor: '#f87171', glowColor: 'rgba(74,16,16,0.3)', iconColor: '#dc2626', pressedBg: ['#2d0d0d','#1a0808'], disabledBg: '#0a0303', disabledText: '#4a2020' },
      danger:    { background: ['#dc2626','#b91c1c'], borderColor: '#ef4444', textColor: '#fff1f1', glowColor: 'rgba(239,68,68,0.5)', iconColor: '#fecaca', pressedBg: ['#b91c1c','#991b1b'], disabledBg: '#3b0a0a', disabledText: '#7a3030' },
      gold:      { background: ['#d97706','#b45309'], borderColor: '#fbbf24', textColor: '#1a0a00', glowColor: 'rgba(217,119,6,0.45)', iconColor: '#1a0a00', pressedBg: ['#b45309','#92400e'], disabledBg: '#2a1a05', disabledText: '#5a3010' },
      ghost:     { background: ['transparent','transparent'], borderColor: '#4a1010', textColor: '#9a7070', glowColor: 'transparent', iconColor: '#9a7070', pressedBg: ['rgba(153,27,27,0.1)','rgba(153,27,27,0.1)'], disabledBg: 'transparent', disabledText: '#3d1515' },
    },

    logo: { outerRing: '#7a1a1a', innerRing: '#991b1b', centerGem: '#f87171', runeColor: '#dc2626', bgFill: '#080608', shimmer: '#fca5a5' },

    typography: {
      display:  { fontFamily: 'serif', fontSize: 36, fontWeight: '900', letterSpacing: 1.5 },
      heading:  { fontFamily: 'serif', fontSize: 22, fontWeight: '700', letterSpacing: 0.5 },
      title:    { fontFamily: 'serif', fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },
      body:     { fontFamily: 'serif', fontSize: 14, fontWeight: '400' },
      caption:  { fontFamily: 'serif', fontSize: 11, letterSpacing: 2 },
      btn:      { fontFamily: 'serif', fontSize: 14, fontWeight: '700', letterSpacing: 0.8 },
      btnSm:    { fontFamily: 'serif', fontSize: 12, fontWeight: '600', letterSpacing: 0.8 },
    },
  },

  // ─── ANCIENT PARCHMENT ────────────────────────────────────
  parchment: {
    name: 'Parchment',
    emoji: '📜',
    appTitle: 'The Grand Compendium',
    appSub: 'Annals of the Realm',
    headerLine: '⚜ ❧ ⚜ ❧ ⚜',
    dividerGlyph: '⚜',
    floatingSymbols: '✦❧⚜❦☙✿❀⁂※✵',

    colors: {
      bg:          '#2a1f0e',
      bgDeep:      '#1a1208',
      panel:       '#f5e6c8',
      panelAlt:    '#ede0b5',
      overlay:     'rgba(42,31,14,0.85)',
      border:      '#8b6914',
      borderHover: '#c4922a',
      borderGlow:  '#d4a017',
      primary:     '#7c4f0a',
      primaryHover:'#6b3f08',
      primaryPress:'#5a3206',
      secondary:   '#a0621a',
      accent:      '#c4922a',
      gem:         '#5a3506',
      text:        '#2c1a04',
      textMuted:   '#6b4a1a',
      textFaint:   '#b09060',
      textInverse: '#f5e6c8',
      gold:        '#8b5e0a',
      goldDeep:    '#6b4a08',
      danger:      '#8b1a1a',
      success:     '#2d5a1a',
      warning:     '#8b6914',
      glowPrimary: 'rgba(124,79,10,0.4)',
      glowAccent:  'rgba(196,146,42,0.35)',
      glowGold:    'rgba(139,94,10,0.4)',
    },

    gradients: {
      titleText:    ['#3d1f00', '#7c4f0a', '#c4922a'],
      panelFill:    ['#f5e6c8', '#ede0b5'],
      bgRadial1:    '#4a3418',
      bgRadial2:    '#3a2a12',
      bgBase:       '#2a1f0e',
      btnPrimary:   ['#8b5e0a', '#6b4a08'],
      btnSecondary: ['#e8d5a8', '#ddc89a'],
      btnDanger:    ['#8b1a1a', '#6b0d0d'],
      btnGold:      ['#c4922a', '#a0721a'],
      logoBg:       ['#f5e6c8', '#ddc89a', '#c4a870'],
    },

    shadows: {
      panel:      { shadowColor: '#7c4f0a', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 10 },
      btnPrimary: { shadowColor: '#8b5e0a', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.35, shadowRadius: 8, elevation: 6 },
      btnGold:    { shadowColor: '#c4922a', shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 6 },
      logo:       { shadowColor: '#c4922a', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 24, elevation: 18 },
    },

    borders: { radiusSm: 4, radiusMd: 8, radiusLg: 12, radiusXl: 18, radiusFull: 999, widthSm: 1, widthMd: 1.5, widthLg: 2 },

    buttons: {
      primary:   { background: ['#8b5e0a','#6b4a08'], borderColor: '#c4922a', textColor: '#f5e6c8', glowColor: 'rgba(139,94,10,0.4)', iconColor: '#fde68a', pressedBg: ['#6b4a08','#4a3206'], disabledBg: '#c8b080', disabledText: '#8a7050' },
      secondary: { background: ['#e8d5a8','#ddc89a'], borderColor: '#8b6914', textColor: '#3d2006', glowColor: 'rgba(139,105,20,0.25)', iconColor: '#5a3206', pressedBg: ['#ddc89a','#d0ba88'], disabledBg: '#d8c8a0', disabledText: '#9a8860' },
      danger:    { background: ['#8b1a1a','#6b0d0d'], borderColor: '#b91c1c', textColor: '#fde8e8', glowColor: 'rgba(139,26,26,0.4)', iconColor: '#fca5a5', pressedBg: ['#6b0d0d','#4a0808'], disabledBg: '#c09090', disabledText: '#8a5050' },
      gold:      { background: ['#c4922a','#a0721a'], borderColor: '#d4a017', textColor: '#1a0a00', glowColor: 'rgba(196,146,42,0.45)', iconColor: '#1a0a00', pressedBg: ['#a0721a','#7c5512'], disabledBg: '#c8b080', disabledText: '#7a6030' },
      ghost:     { background: ['transparent','transparent'], borderColor: '#8b6914', textColor: '#6b4a1a', glowColor: 'transparent', iconColor: '#8b6914', pressedBg: ['rgba(139,94,10,0.08)','rgba(139,94,10,0.08)'], disabledBg: 'transparent', disabledText: '#b09060' },
    },

    logo: { outerRing: '#8b6914', innerRing: '#c4922a', centerGem: '#3d1f00', runeColor: '#7c4f0a', bgFill: '#f5e6c8', shimmer: '#d4a017' },

    typography: {
      display:  { fontFamily: 'serif', fontSize: 34, fontWeight: '800', letterSpacing: 1.5 },
      heading:  { fontFamily: 'serif', fontSize: 21, fontWeight: '700', letterSpacing: 0.5 },
      title:    { fontFamily: 'serif', fontSize: 16, fontWeight: '700', letterSpacing: 0.3 },
      body:     { fontFamily: 'serif', fontSize: 14, fontWeight: '400' },
      caption:  { fontFamily: 'serif', fontSize: 11, letterSpacing: 2 },
      btn:      { fontFamily: 'serif', fontSize: 14, fontWeight: '700', letterSpacing: 0.8 },
      btnSm:    { fontFamily: 'serif', fontSize: 12, fontWeight: '600', letterSpacing: 0.8 },
    },
  },

  // ─── HEROIC & EPIC ────────────────────────────────────────
  heroic: {
    name: 'Heroic',
    emoji: '⚔️',
    appTitle: 'Hall of Heroes',
    appSub: 'Chronicle of Legend',
    headerLine: '⚔ ⚜ 🛡 ⚜ ⚔',
    dividerGlyph: '⚜',
    floatingSymbols: '⚔🛡⚜🏰⚡🌟✦❋',

    colors: {
      bg:          '#060d1f',
      bgDeep:      '#020610',
      panel:       '#0d1a35',
      panelAlt:    '#132040',
      overlay:     'rgba(6,13,31,0.88)',
      border:      '#1a3a6e',
      borderHover: '#2a6aaa',
      borderGlow:  '#3b82f6',
      primary:     '#1d4ed8',
      primaryHover:'#1e40af',
      primaryPress:'#1e3a8a',
      secondary:   '#3b82f6',
      accent:      '#93c5fd',
      gem:         '#bfdbfe',
      text:        '#e8f0ff',
      textMuted:   '#6a85b5',
      textFaint:   '#2a3a5e',
      textInverse: '#ffffff',
      gold:        '#fbbf24',
      goldDeep:    '#d97706',
      danger:      '#ef4444',
      success:     '#22c55e',
      warning:     '#f59e0b',
      glowPrimary: 'rgba(29,78,216,0.45)',
      glowAccent:  'rgba(59,130,246,0.35)',
      glowGold:    'rgba(251,191,36,0.4)',
    },

    gradients: {
      titleText:    ['#93c5fd', '#fbbf24', '#60a5fa'],
      panelFill:    ['#0d1a35', '#091228'],
      bgRadial1:    '#0f2a5e',
      bgRadial2:    '#0a1535',
      bgBase:       '#060d1f',
      btnPrimary:   ['#1d4ed8', '#1e3a8a'],
      btnSecondary: ['#132040', '#0d1a35'],
      btnDanger:    ['#991b1b', '#7f1d1d'],
      btnGold:      ['#d97706', '#b45309'],
      logoBg:       ['#0a1535', '#0f2a5e', '#060d1f'],
    },

    shadows: {
      panel:      { shadowColor: '#1d4ed8', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.22, shadowRadius: 24, elevation: 12 },
      btnPrimary: { shadowColor: '#3b82f6', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.45, shadowRadius: 12, elevation: 8 },
      btnGold:    { shadowColor: '#fbbf24', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.45, shadowRadius: 10, elevation: 8 },
      logo:       { shadowColor: '#93c5fd', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.75, shadowRadius: 28, elevation: 20 },
    },

    borders: { radiusSm: 8, radiusMd: 12, radiusLg: 16, radiusXl: 24, radiusFull: 999, widthSm: 1, widthMd: 1.5, widthLg: 2 },

    buttons: {
      primary:   { background: ['#1d4ed8','#1e3a8a'], borderColor: '#3b82f6', textColor: '#ffffff', glowColor: 'rgba(29,78,216,0.5)', iconColor: '#bfdbfe', pressedBg: ['#1e3a8a','#1e3270'], disabledBg: '#0d1a35', disabledText: '#2a3a5e' },
      secondary: { background: ['#0d1a35','#091228'], borderColor: '#1a3a6e', textColor: '#93c5fd', glowColor: 'rgba(26,58,110,0.3)', iconColor: '#3b82f6', pressedBg: ['#132040','#0d1a35'], disabledBg: '#060d1f', disabledText: '#1a2a4e' },
      danger:    { background: ['#991b1b','#7f1d1d'], borderColor: '#dc2626', textColor: '#fecaca', glowColor: 'rgba(153,27,27,0.45)', iconColor: '#fca5a5', pressedBg: ['#7f1d1d','#6b0d0d'], disabledBg: '#1a0505', disabledText: '#4a2020' },
      gold:      { background: ['#d97706','#b45309'], borderColor: '#fbbf24', textColor: '#1a0a00', glowColor: 'rgba(217,119,6,0.5)', iconColor: '#1a0a00', pressedBg: ['#b45309','#92400e'], disabledBg: '#1a1005', disabledText: '#3a2a10' },
      ghost:     { background: ['transparent','transparent'], borderColor: '#1a3a6e', textColor: '#6a85b5', glowColor: 'transparent', iconColor: '#6a85b5', pressedBg: ['rgba(29,78,216,0.1)','rgba(29,78,216,0.1)'], disabledBg: 'transparent', disabledText: '#1a2a4e' },
    },

    logo: { outerRing: '#1a3a6e', innerRing: '#1d4ed8', centerGem: '#93c5fd', runeColor: '#3b82f6', bgFill: '#060d1f', shimmer: '#60a5fa' },

    typography: {
      display:  { fontFamily: 'serif', fontSize: 36, fontWeight: '900', letterSpacing: 2 },
      heading:  { fontFamily: 'serif', fontSize: 22, fontWeight: '700', letterSpacing: 1 },
      title:    { fontFamily: 'serif', fontSize: 16, fontWeight: '700', letterSpacing: 0.5 },
      body:     { fontFamily: 'serif', fontSize: 14, fontWeight: '400' },
      caption:  { fontFamily: 'serif', fontSize: 11, letterSpacing: 2 },
      btn:      { fontFamily: 'serif', fontSize: 14, fontWeight: '700', letterSpacing: 1 },
      btnSm:    { fontFamily: 'serif', fontSize: 12, fontWeight: '600', letterSpacing: 1 },
    },
  },
};

// ─── SPACING & SIZING ───────────────────────────────────────
export const SPACING = {
  xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48,
};

export const ICON_SIZE = {
  sm: 16, md: 20, lg: 24, xl: 32,
};

// ─── BUTTON SIZE VARIANTS ───────────────────────────────────
export const BUTTON_SIZES = {
  sm:  { paddingVertical: 8,  paddingHorizontal: 14, fontSize: 12, iconSize: 14, borderRadius: 8,  height: 36 },
  md:  { paddingVertical: 12, paddingHorizontal: 20, fontSize: 14, iconSize: 18, borderRadius: 12, height: 46 },
  lg:  { paddingVertical: 16, paddingHorizontal: 28, fontSize: 16, iconSize: 20, borderRadius: 14, height: 56 },
  xl:  { paddingVertical: 20, paddingHorizontal: 36, fontSize: 18, iconSize: 22, borderRadius: 16, height: 68 },
  fab: { width: 56, height: 56, borderRadius: 999, paddingVertical: 0, paddingHorizontal: 0, fontSize: 24, iconSize: 24 },
};

// ─── ANIMATION PRESETS ─────────────────────────────────────
export const ANIMATION = {
  pressScale:   0.96,
  pressOpacity: 0.85,
  duration:     150,
  springConfig: { tension: 300, friction: 20 },
};
