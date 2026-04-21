import { useEffect, useRef, useState } from 'react'
import { View, Text, Animated, StyleSheet, Dimensions, Platform } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useTheme } from '@/hooks/useTheme'

const { width: W, height: H } = Dimensions.get('window')
const NUM_PARTICLES = Platform.OS === 'web' ? 22 : 14

interface ParticleStyle {
  left: number
  top: number
  size: number
  startOpacity: number
  amplitude: number
  duration: number
  delay: number
}

function FloatingParticle({ symbol, style, color }: { symbol: string; style: ParticleStyle; color: string }) {
  const y = useRef(new Animated.Value(0)).current
  const opacity = useRef(new Animated.Value(style.startOpacity)).current
  const rotate = useRef(new Animated.Value(0)).current

  useEffect(() => {
    const { duration: dur, delay } = style
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.sequence([
            Animated.timing(y, { toValue: -style.amplitude, duration: dur / 2, useNativeDriver: true }),
            Animated.timing(y, { toValue: 0, duration: dur / 2, useNativeDriver: true }),
          ]),
          Animated.sequence([
            Animated.timing(opacity, { toValue: style.startOpacity * 1.6, duration: dur / 2, useNativeDriver: true }),
            Animated.timing(opacity, { toValue: style.startOpacity, duration: dur / 2, useNativeDriver: true }),
          ]),
          Animated.timing(rotate, { toValue: 1, duration: dur * 3, useNativeDriver: true }),
        ]),
      ])
    ).start()
  }, [])

  const spin = rotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] })

  return (
    <Animated.Text style={[
      particleStyles.particle,
      { left: style.left, top: style.top, fontSize: style.size, color, transform: [{ translateY: y }, { rotate: spin }], opacity },
    ]}>
      {symbol}
    </Animated.Text>
  )
}

const particleStyles = StyleSheet.create({
  particle: { position: 'absolute', zIndex: 1 },
})

function useParticles(symbols: string) {
  const [particles, setParticles] = useState<{ id: number; symbol: string; style: ParticleStyle }[]>([])
  useEffect(() => {
    setParticles(Array.from({ length: NUM_PARTICLES }, (_, i) => ({
      id: i,
      symbol: symbols[Math.floor(Math.random() * symbols.length)],
      style: {
        left: Math.random() * (W - 40),
        top: Math.random() * (H - 40),
        size: 10 + Math.random() * 18,
        startOpacity: 0.03 + Math.random() * 0.08,
        amplitude: 20 + Math.random() * 30,
        duration: 5000 + Math.random() * 6000,
        delay: Math.random() * 4000,
      },
    })))
  }, [symbols])
  return particles
}

interface Props {
  children?: React.ReactNode
  standalone?: boolean
}

export function ThemeBackground({ children, standalone = false }: Props) {
  const { theme } = useTheme()
  const g = theme.gradients
  const c = theme.colors
  const particles = useParticles(theme.floatingSymbols)

  return (
    <View style={standalone ? styles.absolute : styles.full}>
      <LinearGradient
        colors={[g.bgRadial1, g.bgRadial2, g.bgBase]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={[styles.radialOverlay, styles.radialTL, { backgroundColor: g.bgRadial1 }]} />
      <View style={[styles.radialOverlay, styles.radialBR, { backgroundColor: g.bgRadial2 }]} />
      {Platform.OS === 'web' && <View style={[StyleSheet.absoluteFill, styles.noiseOverlay]} />}
      {particles.map(p => (
        <FloatingParticle key={p.id} symbol={p.symbol} style={p.style} color={c.accent} />
      ))}
      {children && <View style={styles.childrenWrapper}>{children}</View>}
    </View>
  )
}

const styles = StyleSheet.create({
  full: { flex: 1, position: 'relative', overflow: 'hidden' },
  absolute: { ...StyleSheet.absoluteFillObject, overflow: 'hidden' },
  radialOverlay: { position: 'absolute', width: W * 0.8, height: W * 0.8, borderRadius: W * 0.4, opacity: 0.25 },
  radialTL: { top: -W * 0.2, left: -W * 0.2 },
  radialBR: { bottom: -W * 0.2, right: -W * 0.2 },
  noiseOverlay: { zIndex: 0, opacity: 0.18 },
  childrenWrapper: { flex: 1, zIndex: 2 },
})
