import { useState, useMemo } from 'react'
import {
  Modal, View, Text, TouchableOpacity, FlatList,
  TextInput, StyleSheet, Platform, KeyboardAvoidingView,
} from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

export interface PickerOption {
  value: string
  label: string
  subtitle?: string
  badge?: string
  badgeColor?: string
}

interface Props {
  visible: boolean
  title: string
  options: PickerOption[]
  selected?: string
  onSelect: (value: string) => void
  onClose: () => void
  searchable?: boolean
}

export function OptionPickerModal({
  visible, title, options, selected, onSelect, onClose, searchable = true,
}: Props) {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim()
    if (!q) return options
    return options.filter(
      (o) => o.label.toLowerCase().includes(q) || (o.subtitle ?? '').toLowerCase().includes(q)
    )
  }, [query, options])

  function handleSelect(value: string) {
    onSelect(value)
    setQuery('')
    onClose()
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <TouchableOpacity style={styles.backdropTouch} onPress={onClose} />

        <View style={[styles.sheet, { backgroundColor: c.panel, borderColor: c.border, borderRadius: b.xl }]}>
          {/* Handle bar */}
          <View style={[styles.handle, { backgroundColor: c.border }]} />

          {/* Header */}
          <View style={styles.sheetHeader}>
            <Text style={[styles.sheetTitle, { color: c.gem, fontFamily: theme.fonts.heading.family }]}>
              {title}
            </Text>
            <TouchableOpacity accessibilityRole="button" accessibilityLabel="Close options" onPress={onClose} style={[styles.closeBtn, { backgroundColor: c.surface, borderRadius: b.full }]}>
              <Ionicons name="close" size={16} color={c.textMuted} />
            </TouchableOpacity>
          </View>

          {/* Search */}
          {searchable && (
            <View style={[styles.searchWrap, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.md }]}>
              <Ionicons name="search-outline" size={16} color={c.textFaint} />
              <TextInput
                style={[styles.searchInput, { color: c.text, fontFamily: theme.fonts.body.family }]}
                placeholder="Search..."
                placeholderTextColor={c.textFaint}
                value={query}
                onChangeText={setQuery}
                autoCorrect={false}
                autoCapitalize="none"
              />
              {query.length > 0 && (
                <TouchableOpacity onPress={() => setQuery('')}>
                  <Ionicons name="close-circle" size={16} color={c.textFaint} />
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Options list */}
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.value}
            style={styles.list}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const isSelected = selected === item.value
              return (
                <TouchableOpacity
                  accessibilityRole="radio"
                  accessibilityLabel={item.label}
                  accessibilityState={{ checked: isSelected }}
                  style={[
                    styles.option,
                    {
                      backgroundColor: isSelected ? c.goldMid + '18' : 'transparent',
                      borderBottomColor: c.border + '55',
                    },
                  ]}
                  onPress={() => handleSelect(item.value)}
                  activeOpacity={0.7}
                >
                  <View style={styles.optionLeft}>
                    <Text style={[styles.optionLabel, { color: isSelected ? c.goldMid : c.text, fontFamily: theme.fonts.title.family }]}>
                      {item.label}
                    </Text>
                    {item.subtitle && (
                      <Text style={[styles.optionSubtitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                        {item.subtitle}
                      </Text>
                    )}
                  </View>
                  <View style={styles.optionRight}>
                    {item.badge && (
                      <View style={[styles.badge, { backgroundColor: (item.badgeColor ?? c.accent) + '22', borderColor: (item.badgeColor ?? c.accent) + '55' }]}>
                        <Text style={[styles.badgeText, { color: item.badgeColor ?? c.accent }]}>
                          {item.badge}
                        </Text>
                      </View>
                    )}
                    {isSelected && (
                      <Ionicons name="checkmark-circle" size={20} color={c.goldMid} />
                    )}
                  </View>
                </TouchableOpacity>
              )
            }}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={[styles.emptyText, { color: c.textFaint }]}>No results for "{query}"</Text>
              </View>
            }
          />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop:       { flex: 1, justifyContent: 'flex-end' },
  backdropTouch:  { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
  sheet:          { width: '100%', maxWidth: 560, alignSelf: 'center', maxHeight: '75%', borderWidth: 1, borderBottomWidth: 0, paddingBottom: 32 },
  handle:         { width: 36, height: 4, borderRadius: 2, alignSelf: 'center', marginTop: SPACING.sm },
  sheetHeader:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingVertical: SPACING.md },
  sheetTitle:     { fontSize: 18, fontWeight: '700' },
  closeBtn:       { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  searchWrap:     { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginHorizontal: SPACING.lg, marginBottom: SPACING.sm, paddingHorizontal: SPACING.md, paddingVertical: 10, borderWidth: 1 },
  searchInput:    { flex: 1, fontSize: 14 },
  list:           { paddingHorizontal: SPACING.lg },
  option:         { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: SPACING.md, borderBottomWidth: 1 },
  optionLeft:     { flex: 1, gap: 2 },
  optionLabel:    { fontSize: 14, fontWeight: '600' },
  optionSubtitle: { fontSize: 12 },
  optionRight:    { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginLeft: SPACING.sm },
  badge:          { borderWidth: 1, borderRadius: 20, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText:      { fontSize: 10, fontWeight: '700' },
  empty:          { paddingVertical: SPACING.xl, alignItems: 'center' },
  emptyText:      { fontSize: 13 },
})
