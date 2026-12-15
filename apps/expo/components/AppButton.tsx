import { useRef } from 'react'
import { TouchableOpacity, Animated, Text, View, StyleSheet, Platform } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { useTheme } from '@/hooks/useTheme'
import { BUTTON_SIZES, ANIMATION } from '@/constants/designTokens'

interface Props {
  label?: string
  icon?: string
  iconRight?: boolean
  variant?: 'primary' | 'secondary' | 'danger' | 'gold' | 'ghost'
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'fab'
  onPress?: () => void
  onLongPress?: () => void
  disabled?: boolean
  loading?: boolean
  fullWidth?: boolean
  style?: object
  labelStyle?: object
}

export function AppButton({
  label, icon, iconRight,
  variant = 'primary', size = 'md',
  onPress, onLongPress,
  disabled = false, loading = false,
  fullWidth = false, style, labelStyle,
}: Props) {
  const { theme } = useTheme()
  const btn = theme.buttons[variant] ?? theme.buttons.primary
  const sz = BUTTON_SIZES[size] ?? BUTTON_SIZES.md
  const isFab = size === 'fab'

  const scale = useRef(new Animated.Value(1)).current
  const opacity = useRef(new Animated.Value(1)).current

  const pressIn = () => Animated.parallel([
    Animated.spring(scale, { toValue: ANIMATION.pressScale, useNativeDriver: true, ...ANIMATION.spring }),
    Animated.timing(opacity, { toValue: disabled ? 1 : ANIMATION.pressOpacity, duration: ANIMATION.duration, useNativeDriver: true }),
  ]).start()

  const pressOut = () => Animated.parallel([
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, ...ANIMATION.spring }),
    Animated.timing(opacity, { toValue: 1, duration: ANIMATION.duration, useNativeDriver: true }),
  ]).start()

  const bgColors = disabled ? [btn.disabledBg, btn.disabledBg] : btn.bg
  const textColor = disabled ? btn.disabledText : btn.text

  const webStyle = Platform.OS === 'web' && !disabled ? {
    boxShadow: `0 4px 18px ${btn.glow}`,
    cursor: 'pointer',
    transition: 'all 0.18s ease',
  } : {}

  return (
    <Animated.View style={[{ transform: [{ scale }], opacity }, fullWidth && { width: '100%' }]}>
      <TouchableOpacity
        onPress={!disabled && !loading ? onPress : undefined}
        onLongPress={!disabled && !loading ? onLongPress : undefined}
        onPressIn={pressIn} onPressOut={pressOut}
        activeOpacity={1} disabled={disabled || loading}
        accessibilityRole="button" accessibilityState={{ disabled: disabled || loading, busy: loading }}
        accessibilityLabel={label}
      >
        <LinearGradient
          colors={bgColors as [string, string]}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={[
            styles.base,
            {
              minHeight: sz.height,
              width: isFab ? (sz as any).width : fullWidth ? '100%' : undefined,
              borderRadius: sz.radius,
              borderColor: disabled ? (variant === 'ghost' ? 'transparent' : theme.colors.border) : btn.border,
              borderWidth: variant === 'ghost' ? theme.borders.thin : theme.borders.mid,
              paddingVertical: isFab ? 0 : (sz as any).paddingV,
              paddingHorizontal: isFab ? 0 : (sz as any).paddingH,
              alignSelf: fullWidth ? 'stretch' : 'auto',
            },
            !disabled && Platform.OS !== 'web' && theme.shadows.btnMain,
            webStyle,
            style,
          ] as any}
        >
          {!disabled && variant !== 'ghost' && (
            <View style={[styles.shine, { borderRadius: sz.radius - 2 }]} />
          )}
          <View style={[styles.content, isFab && styles.fabContent]}>
            {loading ? (
              <Text style={[styles.loadDots, { color: textColor, fontSize: sz.fontSize }]}>···</Text>
            ) : (
              <>
                {icon && !iconRight && (
                  <Text style={{ color: btn.icon, fontSize: sz.iconSize, marginRight: label ? 8 : 0 }}>{icon}</Text>
                )}
                {label && (
                  <Text style={[styles.label, { color: textColor, fontSize: sz.fontSize, fontFamily: theme.fonts.btn.family, letterSpacing: 0.3, fontWeight: '700' }, labelStyle as any]} numberOfLines={1}>
                    {label}
                  </Text>
                )}
                {icon && iconRight && (
                  <Text style={{ color: btn.icon, fontSize: sz.iconSize, marginLeft: label ? 8 : 0 }}>{icon}</Text>
                )}
              </>
            )}
          </View>
          {!disabled && variant !== 'ghost' && (
            <View style={[styles.glowEdge, { backgroundColor: btn.border, borderBottomLeftRadius: sz.radius, borderBottomRightRadius: sz.radius }]} />
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  base:      { overflow: 'hidden', justifyContent: 'center', alignItems: 'center', position: 'relative' },
  content:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  fabContent:{ width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  label:     { textAlign: 'center', includeFontPadding: false },
  loadDots:  { letterSpacing: 4 },
  shine:     { position: 'absolute', top: 0, left: 0, right: 0, height: 0, backgroundColor: 'rgba(255,255,255,0.07)', zIndex: 1 },
  glowEdge:  { position: 'absolute', bottom: 0, left: 0, right: 0, height: 1.5, opacity: 0.35, zIndex: 1 },
})
