import identity from '../../../packages/brand/identity.json'

export const BRAND = identity
export const BRAND_FONTS = {
  display: { family: 'Cinzel_600SemiBold', size: 32, weight: '600', letterSpacing: 0.5 },
  heading: { family: 'Cinzel_600SemiBold', size: 20, weight: '600', letterSpacing: 0.3 },
  title: { family: 'Cinzel_600SemiBold', size: 15, weight: '600', letterSpacing: 0.2 },
  body: { family: 'System', size: 15, weight: '400', letterSpacing: 0 },
  caption: { family: 'System', size: 12, weight: '400', letterSpacing: 0.6 },
  btn: { family: 'System', size: 14, weight: '600', letterSpacing: 0.3 },
  rune: { family: 'serif', size: 14, weight: '400', letterSpacing: 6 },
}
const p = identity.palette
export const ARCANE_MODES = {
  dark: {
    colors: {
      bg: p.arcaneBlack, bgDeep: '#17101F', surface: '#281E39', panel: '#302341', panelAlt: '#3B2C50',
      overlay: 'rgba(32,21,47,0.92)', border: '#594669', borderHover: p.amethyst, borderGlow: p.amethyst,
      primary: '#76549C', primaryHover: '#68488D', primaryPress: p.royalPurple,
      secondary: p.amethyst, accent: '#C4ADE0', gem: p.parchment,
      text: p.parchment, textMuted: '#C9BFD5', textFaint: '#AB9EBB', textInverse: '#FFFFFF',
      gold: p.antiqueGold, goldMid: p.antiqueGold, goldLight: '#E9D4AA',
      danger: '#D33E51', success: '#80C5A6', warning: p.antiqueGold,
      glowPrimary: 'rgba(150,118,193,0.12)', glowAccent: 'rgba(150,118,193,0.08)', glowGold: 'rgba(212,180,119,0.10)',
    },
    gradients: {
      titleText: [p.parchment, p.parchment, p.parchment],
      bgRadial1: '#30203F', bgRadial2: '#241A33', bgBase: p.arcaneBlack,
      panelFill: ['#302341', '#281E39'], logoBg: [p.arcaneBlack, p.royalPurple, p.arcaneBlack],
    },
  },
  light: {
    colors: {
      bg: p.parchment, bgDeep: '#EBE4D7', surface: '#FFFCF7', panel: '#F8F3EA', panelAlt: '#ECE4F1',
      overlay: 'rgba(245,239,227,0.94)', border: '#C4B7CF', borderHover: p.royalPurple, borderGlow: p.amethyst,
      primary: p.royalPurple, primaryHover: '#462B65', primaryPress: '#392153', secondary: '#654588',
      accent: '#654588', gem: p.royalPurple, text: p.arcaneBlack, textMuted: '#605269', textFaint: '#75667C', textInverse: '#FFFFFF',
      gold: '#76551E', goldMid: '#76551E', goldLight: '#8B672B', danger: '#B32E42', success: '#26704D', warning: '#76551E',
      glowPrimary: 'rgba(83,54,117,0.08)', glowAccent: 'rgba(150,118,193,0.06)', glowGold: 'rgba(212,180,119,0.08)',
    },
    gradients: {
      titleText: [p.royalPurple, p.royalPurple, p.royalPurple],
      bgRadial1: '#F0E8F5', bgRadial2: '#F8F3EA', bgBase: p.parchment,
      panelFill: ['#FFFCF7', '#F8F3EA'], logoBg: [p.parchment, '#ECE4F1', p.parchment],
    },
  },
}
