import type { ReactNode } from 'react'
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  useWindowDimensions,
  type ViewStyle,
  type StyleProp,
  type ScrollViewProps,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/hooks/useTheme'
import { WORKSPACE } from '@/constants/workspace'
export type IconName = React.ComponentProps<typeof Ionicons>['name']

export function WorkspacePage({ children, ...props }: ScrollViewProps) {
  const { theme } = useTheme()
  const { width } = useWindowDimensions()
  return (
    <ScrollView
      {...props}
      style={[{ flex: 1, backgroundColor: theme.colors.bg }, props.style]}
      contentContainerStyle={[
        styles.page,
        {
          padding:
            width >= 1000
              ? WORKSPACE.pagePadding.wide
              : WORKSPACE.pagePadding.compact,
        },
        props.contentContainerStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  )
}
export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string
  title: string
  description?: string
  action?: ReactNode
}) {
  const { theme } = useTheme()
  const c = theme.colors
  return (
    <View style={styles.headingRow}>
      <View style={{ flex: 1, minWidth: 200, gap: 7 }}>
        {eyebrow && (
          <Text style={[styles.eyebrow, { color: c.goldMid }]}>
            {eyebrow.toUpperCase()}
          </Text>
        )}
        <Text
          accessibilityRole="header"
          style={[
            styles.pageTitle,
            { color: c.text, fontFamily: theme.fonts.display.family },
          ]}
        >
          {title}
        </Text>
        {description && (
          <Text style={[styles.body, { color: c.textMuted }]}>
            {description}
          </Text>
        )}
      </View>
      {action}
    </View>
  )
}
export function Surface({
  children,
  style,
}: {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}) {
  const { theme } = useTheme()
  return (
    <View
      style={[
        styles.surface,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border + '88',
        },
        style,
      ]}
    >
      {children}
    </View>
  )
}
export function ActionButton({
  label,
  icon,
  onPress,
  variant = 'primary',
  small = false,
  disabled = false,
  busy = false,
}: {
  label: string
  icon?: IconName
  onPress: () => void
  variant?: 'primary' | 'secondary' | 'quiet' | 'danger'
  small?: boolean
  disabled?: boolean
  busy?: boolean
}) {
  const { theme } = useTheme()
  const c = theme.colors
  const color =
    variant === 'primary'
      ? c.textInverse
      : variant === 'danger'
        ? c.danger
        : c.textMuted
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: disabled || busy, busy }}
      onPress={onPress}
      disabled={disabled || busy}
      activeOpacity={0.8}
      style={[
        styles.action,
        {
          minHeight: small ? 36 : 44,
          paddingHorizontal: small ? 12 : 16,
          backgroundColor:
            variant === 'primary'
              ? c.primary
              : variant === 'secondary'
                ? c.panel
                : 'transparent',
          borderColor: variant === 'secondary' ? c.border : 'transparent',
          opacity: disabled ? 0.45 : 1,
        },
      ]}
    >
      {icon && <Ionicons name={icon} size={small ? 15 : 17} color={color} />}
      <Text
        style={{
          color,
          fontSize: small ? 12 : 13,
          fontWeight: '600',
          flexShrink: 1,
        }}
      >
        {busy ? 'Working…' : label}
      </Text>
    </TouchableOpacity>
  )
}
export function SectionHeading({
  title,
  description,
  action,
  onPress,
}: {
  title: string
  description?: string
  action?: string
  onPress?: () => void
}) {
  const { theme } = useTheme()
  const c = theme.colors
  return (
    <View style={styles.sectionRow}>
      <View style={{ flex: 1, gap: 4 }}>
        <Text
          accessibilityRole="header"
          style={{
            color: c.text,
            fontSize: WORKSPACE.type.section,
            fontWeight: '600',
          }}
        >
          {title}
        </Text>
        {description && (
          <Text style={{ color: c.textMuted, fontSize: 12, lineHeight: 18 }}>
            {description}
          </Text>
        )}
      </View>
      {action && (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={action}
          onPress={onPress}
          style={styles.textAction}
        >
          <Text style={{ color: c.accent, fontSize: 12, fontWeight: '600' }}>
            {action}
          </Text>
          <Ionicons name="arrow-forward" size={14} color={c.accent} />
        </TouchableOpacity>
      )}
    </View>
  )
}
export function SearchField({
  value,
  onChangeText,
  placeholder,
  label,
}: {
  value: string
  onChangeText: (text: string) => void
  placeholder: string
  label?: string
}) {
  const { theme } = useTheme()
  const c = theme.colors
  return (
    <View
      style={[
        styles.search,
        { backgroundColor: c.surface, borderColor: c.border + '99' },
      ]}
    >
      <Ionicons name="search-outline" size={18} color={c.textFaint} />
      <TextInput
        accessibilityLabel={label ?? placeholder}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={c.textFaint}
        style={[styles.searchInput, { color: c.text }]}
      />
      {value.length > 0 && (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChangeText('')}
          hitSlop={8}
        >
          <Ionicons name="close-circle" size={17} color={c.textMuted} />
        </TouchableOpacity>
      )}
    </View>
  )
}
export function FilterChips({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string; count?: number }[]
  value: string
  onChange: (value: string) => void
}) {
  const { theme } = useTheme()
  const c = theme.colors
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chips}
    >
      {options.map((option) => {
        const selected = option.value === value
        return (
          <TouchableOpacity
            key={option.value}
            accessibilityRole="tab"
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[
              styles.chip,
              {
                borderColor: selected ? c.accent + '99' : c.border + '66',
                backgroundColor: selected ? c.primary + '20' : 'transparent',
              },
            ]}
          >
            <Text
              style={{
                color: selected ? c.accent : c.textMuted,
                fontSize: 12,
                fontWeight: selected ? '600' : '400',
              }}
            >
              {option.label}
              {option.count === undefined ? '' : `  ${option.count}`}
            </Text>
          </TouchableOpacity>
        )
      })}
    </ScrollView>
  )
}
export function StateMessage({
  icon = 'book-outline',
  title,
  description,
  action,
}: {
  icon?: IconName
  title: string
  description: string
  action?: ReactNode
}) {
  const { theme } = useTheme()
  const c = theme.colors
  return (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: c.primary + '18' }]}>
        <Ionicons name={icon} size={26} color={c.accent} />
      </View>
      <Text
        style={{
          color: c.text,
          fontSize: 18,
          fontWeight: '600',
          textAlign: 'center',
        }}
      >
        {title}
      </Text>
      <Text
        style={[
          styles.body,
          { color: c.textMuted, maxWidth: 380, textAlign: 'center' },
        ]}
      >
        {description}
      </Text>
      {action}
    </View>
  )
}
export function StatusPill({ status }: { status: string }) {
  const { theme } = useTheme()
  const c = theme.colors
  const color =
    status === 'active'
      ? c.success
      : status === 'paused'
        ? c.warning
        : c.textMuted
  return (
    <View style={[styles.status, { backgroundColor: color + '14' }]}>
      <View
        style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: color }}
      />
      <Text
        style={{
          color,
          fontSize: WORKSPACE.type.eyebrow,
          fontWeight: '600',
          textTransform: 'capitalize',
        }}
      >
        {status}
      </Text>
    </View>
  )
}
export const workspaceStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 20 },
  body: { fontSize: WORKSPACE.type.body, lineHeight: 22 },
  field: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: WORKSPACE.radius.control,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
  },
})
const styles = StyleSheet.create({
  page: {
    width: '100%',
    maxWidth: WORKSPACE.maxWidth,
    alignSelf: 'center',
    gap: 26,
    paddingBottom: 40,
  },
  headingRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 18,
  },
  eyebrow: {
    fontSize: WORKSPACE.type.eyebrow,
    fontWeight: '600',
    letterSpacing: 2,
  },
  pageTitle: { fontSize: WORKSPACE.type.page, lineHeight: 40 },
  body: { fontSize: WORKSPACE.type.body, lineHeight: 22 },
  surface: {
    borderWidth: 1,
    borderRadius: WORKSPACE.radius.card,
    padding: WORKSPACE.gap,
    gap: 18,
    overflow: 'hidden',
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: WORKSPACE.radius.control,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  textAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 36,
  },
  search: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderRadius: WORKSPACE.radius.control,
  },
  searchInput: { flex: 1, minWidth: 0, fontSize: 14, paddingVertical: 12 },
  chips: { flexDirection: 'row', gap: 8, paddingVertical: 2 },
  chip: {
    minHeight: 36,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  empty: {
    paddingVertical: 30,
    paddingHorizontal: 18,
    alignItems: 'center',
    gap: 14,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
})
