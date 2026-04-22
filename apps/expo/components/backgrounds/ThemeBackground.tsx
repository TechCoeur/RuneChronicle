import { useEffect, useRef, useState } from 'react'
import { View, Text, Animated, StyleSheet, Dimensions, Platform } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useTheme } from '@/hooks/useTheme'

const { width: W, height: H } = Dimensions.get('window')
const N_PARTICLES = Platform.OS === 'web' ? 20 : 12

interface ParticleStyle {
  left: number; top: number; size: number
  op: number; amp: number; dur: number; delay: number
}

function Particle({ symbol, style, color }: { symbol: string; style: ParticleStyle; color: string }) {
  const y = useRef(new Animated.Value(0)).current
  const op = useRef(new Animated.Value(style.op)).current

  useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.delay(style.delay),
      Animated.parallel([
        Animated.sequence([
          Animated.timing(y,  { toValue: -style.amp, duration: style.dur / 2, useNativeDriver: true }),
          Animated.timing(y,  { toValue: 0,          duration: style.dur / 2, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(op, { toValue: style.op * 1.8, duration: style.dur / 2, useNativeDriver: true }),
          Animated.timing(op, { toValue: style.op,       duration: style.dur / 2, useNativeDriver: true }),
        ]),
      ]),
    ])).start()
  }, [])

  return (
    <Animated.Text style={{ position: 'absolute', left: style.left, top: style.top, fontSize: style.size, color, transform: [{ translateY: y }], opacity: op, zIndex: 1 }}>
      {symbol}
    </Animated.Text>
  )
}

export function ThemeBackground({ children }: { children?: React.ReactNode }) {
  const { theme } = useTheme()
  const g = theme.gradients
  const [particles, setParticles] = useState<{ id: number; symbol: string; style: ParticleStyle }[]>([])

  useEffect(() => {
    const chars = theme.floatingSymbols.split('')
    setParticles(Array.from({ length: N_PARTICLES }, (_, i) => ({
      id: i,
      symbol: chars[Math.floor(Math.random() * chars.length)],
      style: {
        left: Math.random() * (W - 40),
        top: Math.random() * (H - 40),
        size: 10 + Math.random() * 16,
        op: 0.03 + Math.random() * 0.08,
        amp: 18 + Math.random() * 28,
        dur: 5000 + Math.random() * 6000,
        delay: Math.random() * 4000,
      },
    })))
  }, [theme.name])

  return (
    <View style={styles.wrap}>
      <LinearGradient colors={[g.bgRadial1, g.bgRadial2, g.bgBase]} start={{ x: 0.2, y: 0 }} end={{ x: 0.8, y: 1 }} style={StyleSheet.absoluteFill} />
      <View style={[styles.radialTL, { backgroundColor: g.bgRadial1 }]} />
      <View style={[styles.radialBR, { backgroundColor: g.bgRadial2 }]} />
      {particles.map(p => <Particle key={p.id} symbol={p.symbol} style={p.style} color={theme.colors.accent} />)}
      <View style={styles.childWrap}>{children}</View>
    </View>
  )
}

const styles = StyleSheet.create({
  wrap:     { flex: 1, position: 'relative', overflow: 'hidden' },
  radialTL: { position: 'absolute', width: W * 0.75, height: W * 0.75, borderRadius: W * 0.375, top: -W * 0.18, left: -W * 0.18, opacity: 0.22 },
  radialBR: { position: 'absolute', width: W * 0.7,  height: W * 0.7,  borderRadius: W * 0.35,  bottom: -W * 0.18, right: -W * 0.18, opacity: 0.20 },
  childWrap:{ flex: 1, zIndex: 2 },
})
