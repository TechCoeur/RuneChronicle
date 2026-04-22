import { useEffect, useRef } from 'react'
import { View, Text, Animated, StyleSheet } from 'react-native'
import Svg, { Circle, Polygon, Line, Text as SvgText, Defs, LinearGradient as SvgGrad, Stop } from 'react-native-svg'
import { useTheme } from '@/hooks/useTheme'

interface Props {
  size?: number
  showTitle?: boolean
  animate?: boolean
}

export function AppLogo({ size = 100, showTitle = true, animate = true }: Props) {
  const { theme } = useTheme()
  const L = theme.logo
  const c = theme.colors
  const pulse = useRef(new Animated.Value(0.65)).current
  const spin  = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (!animate) return
    Animated.loop(Animated.sequence([
      Animated.timing(pulse, { toValue: 1,    duration: 2200, useNativeDriver: true }),
      Animated.timing(pulse, { toValue: 0.65, duration: 2200, useNativeDriver: true }),
    ])).start()
    Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 24000, useNativeDriver: true })
    ).start()
  }, [animate])

  const rotation = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] })

  const s = size, cx = s / 2, cy = s / 2, r = s * 0.43

  const pts = (scale = 1) => {
    const angles = [270, 342, 54, 126, 198]
    return angles.map(a => {
      const rad = a * Math.PI / 180
      return `${cx + Math.cos(rad) * r * scale},${cy + Math.sin(rad) * r * scale}`
    }).join(' ')
  }

  const ticks = Array.from({ length: 20 }, (_, i) => {
    const a = (i / 20) * Math.PI * 2 - Math.PI / 2
    const major = i % 5 === 0
    return {
      x1: cx + Math.cos(a) * r * 1.18, y1: cy + Math.sin(a) * r * 1.18,
      x2: cx + Math.cos(a) * (major ? r * 1.06 : r * 1.11),
      y2: cy + Math.sin(a) * (major ? r * 1.06 : r * 1.11),
      major,
    }
  })

  const gId = `lg_${theme.name}`

  return (
    <View style={[styles.wrap, showTitle && styles.wrapTitle]}>
      <Animated.View style={{
        transform: [{ rotate: rotation }],
        shadowColor: L.centerGem, shadowOffset: { width: 0, height: 0 },
        shadowOpacity: pulse as any, shadowRadius: size * 0.28, elevation: 18,
      }}>
        <Svg width={size} height={size} viewBox={`0 0 ${s} ${s}`}>
          <Defs>
            <SvgGrad id={gId} x1="0%" y1="0%" x2="100%" y2="100%">
              <Stop offset="0%"   stopColor={L.innerRing} stopOpacity="1" />
              <Stop offset="50%"  stopColor={L.shimmer}   stopOpacity="1" />
              <Stop offset="100%" stopColor={L.innerRing} stopOpacity="1" />
            </SvgGrad>
          </Defs>
          <Circle cx={cx} cy={cy} r={r * 1.2} fill="none" stroke={L.outerRing} strokeWidth={s * 0.010} strokeDasharray={`${s * 0.032} ${s * 0.018}`} />
          {ticks.map((t, i) => (
            <Line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2}
              stroke={t.major ? L.shimmer : L.outerRing}
              strokeWidth={t.major ? s * 0.013 : s * 0.007}
              opacity={t.major ? 1 : 0.5}
            />
          ))}
          <Circle cx={cx} cy={cy} r={r * 1.04} fill="none" stroke={L.innerRing} strokeWidth={s * 0.008} opacity={0.45} />
          <Polygon points={pts(1)} fill={L.bgFill} stroke={`url(#${gId})`} strokeWidth={s * 0.022} strokeLinejoin="round" />
          <Polygon points={pts(0.50)} fill="none" stroke={L.runeColor} strokeWidth={s * 0.011} strokeLinejoin="round" opacity={0.65} />
          {[270, 342, 54, 126, 198].map((deg, i) => {
            const a = deg * Math.PI / 180
            return <Line key={i} x1={cx} y1={cy} x2={cx + Math.cos(a) * r * 0.94} y2={cy + Math.sin(a) * r * 0.94} stroke={L.runeColor} strokeWidth={s * 0.007} opacity={0.22} />
          })}
          <SvgText x={cx} y={cy + s * 0.08} textAnchor="middle" fill={L.centerGem} fontSize={s * 0.22} fontWeight="900" opacity={0.95}>20</SvgText>
          {['ᚠ', 'ᚱ', 'ᚦ', 'ᚾ'].map((rune, i) => {
            const angles = [300, 0, 60, 180]
            const a = angles[i] * Math.PI / 180
            return <SvgText key={i} x={cx + Math.cos(a) * r * 1.3} y={cy + Math.sin(a) * r * 1.3 + s * 0.03} textAnchor="middle" fill={L.shimmer} fontSize={s * 0.09} opacity={0.65}>{rune}</SvgText>
          })}
          <Circle cx={cx} cy={cy - r * 0.94} r={s * 0.018} fill={L.shimmer} opacity={0.9} />
        </Svg>
      </Animated.View>

      {showTitle && (
        <View style={styles.titleBlock}>
          <Text style={[styles.title, { color: c.gem }]} numberOfLines={1}>{theme.appTitle}</Text>
          <Text style={[styles.subtitle, { color: c.textMuted }]}>{theme.appSub}</Text>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap:       { alignItems: 'center' },
  wrapTitle:  { gap: 10 },
  titleBlock: { alignItems: 'center', gap: 2 },
  title:      { fontSize: 20, fontWeight: '900', letterSpacing: 2, textAlign: 'center' },
  subtitle:   { fontSize: 11, letterSpacing: 3, textTransform: 'uppercase', textAlign: 'center' },
})
