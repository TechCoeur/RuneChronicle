import { useRef } from 'react'
import {
  TouchableOpacity,
  Animated,
  Text,
  View,
  StyleSheet,
  Platform,
} from 'react-native'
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
  label,
  icon,
  iconRight,
  variant = 'primary',
  size = 'md',
  onPress,
  onLongPress,
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  labelStyle,
}: Props) {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const btn = theme.buttons[variant] ?? theme.buttons.primary
  const sz = BUTTON_SIZES[size] ?? BUTTON_SIZES.md

  const scaleAnim = useRef(new Animated.Value(1)).current
  const opacityAnim = useRef(new Animated.Value(1)).current

  function handlePressIn() {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: ANIMATION.pressScale, useNativeDriver: true, ...ANIMATION.springConfig }),
      Animated.timing(opacityAnim, { toValue: disabled ? 1 : ANIMATION.pressOpacity, duration: ANIMATION.duration, useNativeDriver: true }),
    ]).start()
  }

  function handlePressOut() {
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, ...ANIMATION.springConfig }),
      Animated.timing(opacityAnim, { toValue: 1, duration: ANIMATION.duration, useNativeDriver: true }),
    ]).start()
  }

  const isFab = size === 'fab'
  const bgColors = disabled ? [btn.disabledBg, btn.disabledBg] : btn.background
  const textColor = disabled ? btn.disabledText : btn.textColor

  const containerStyle = [
    styles.base,
    {
      height: sz.height,
      borderRadius: sz.borderRadius,
      borderColor: disabled ? (variant === 'ghost' ? 'transparent' : c.border) : btn.borderColor,
      borderWidth: variant === 'ghost' ? b.widthSm : b.widthMd,
      paddingVertical: isFab ? 0 : sz.paddingVertical,
      paddingHorizontal: isFab ? 0 : sz.paddingHorizontal,
      width: isFab ? (sz as any).width : fullWidth ? '100%' : undefined,
      alignSelf: fullWidth ? 'stretch' : 'auto',
    },
    !disabled && Platform.OS === 'web' && {
      boxShadow: `0 4px 16px ${btn.glowColor}`,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
    },
    !disabled && Platform.OS !== 'web' && theme.shadows.btnPrimary,
    style,
  ]

  return (
    <Animated.View style={[{ transform: [{ scale: scaleAnim }], opacity: opacityAnim }, fullWidth && { width: '100%' }]}>
      <TouchableOpacity
        onPress={!disabled && !loading ? onPress : undefined}
        onLongPress={!disabled && !loading ? onLongPress : undefined}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
        disabled={disabled || loading}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        accessibilityLabel={label}
      >
        <LinearGradient colors={bgColors as [string, string]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={containerStyle as any}>
          {!disabled && variant !== 'ghost' && (
            <View style={[styles.highlight, { borderRadius: sz.borderRadius - 2 }]} />
          )}
          <View style={[styles.content, isFab && styles.fabContent]}>
            {loading ? (
              <Text style={[styles.loadingDot, { color: textColor, fontSize: sz.fontSize }]}>···</Text>
            ) : (
              <>
                {icon && !iconRight && (
                  <Text style={[styles.icon, { color: btn.iconColor, fontSize: sz.iconSize, marginRight: label ? 8 : 0 }]}>{icon}</Text>
                )}
                {label && (
                  <Text style={[styles.label, { color: textColor, fontSize: sz.fontSize, letterSpacing: size === 'sm' ? 0.5 : 1, fontWeight: '700' }, labelStyle as any]} numberOfLines={1}>
                    {label}
                  </Text>
                )}
                {icon && iconRight && (
                  <Text style={[styles.icon, { color: btn.iconColor, fontSize: sz.iconSize, marginLeft: label ? 8 : 0 }]}>{icon}</Text>
                )}
              </>
            )}
          </View>
          {!disabled && variant !== 'ghost' && (
            <View style={[styles.glowEdge, { backgroundColor: btn.borderColor, opacity: 0.3, borderBottomLeftRadius: sz.borderRadius, borderBottomRightRadius: sz.borderRadius }]} />
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  base: { overflow: 'hidden', justifyContent: 'center', alignItems: 'center', position: 'relative' },
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', zIndex: 2 },
  fabContent: { width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' },
  label: { textAlign: 'center', includeFontPadding: false },
  icon: { includeFontPadding: false },
  loadingDot: { letterSpacing: 4 },
  highlight: { position: 'absolute', top: 0, left: 0, right: 0, height: '40%', backgroundColor: 'rgba(255,255,255,0.06)', zIndex: 1 },
  glowEdge: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 1.5, zIndex: 1 },
})
