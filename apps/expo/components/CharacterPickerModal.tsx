import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  ActivityIndicator,
  StyleSheet,
} from 'react-native'
import { useMyCharacters } from '@runechronicle/api'
import type { Character } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

interface Props {
  currentCharacterId: string | null
  onSelect: (characterId: string | null) => void
  onClose: () => void
  isPending?: boolean
}

export function CharacterPickerModal({ currentCharacterId, onSelect, onClose, isPending }: Props) {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders
  const { data: characters, isLoading } = useMyCharacters()

  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      {/* Backdrop */}
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onClose}
      />

      {/* Sheet */}
      <View style={[styles.sheet, { backgroundColor: c.surface, borderColor: c.border + '55', borderRadius: b.xl }]}>
        {/* Handle */}
        <View style={[styles.handle, { backgroundColor: c.textFaint }]} />

        <Text style={[styles.title, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
          Choose Your Character
        </Text>
        <Text style={[styles.sub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
          Select the character you're playing in this campaign.
        </Text>

        {isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator color={c.goldMid} />
          </View>
        ) : !characters || characters.length === 0 ? (
          <View style={styles.center}>
            <Text style={[styles.emptyIcon, { color: c.textFaint }]}>🧙</Text>
            <Text style={[styles.emptyText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              No characters yet. Create one from the Characters tab.
            </Text>
          </View>
        ) : (
          <FlatList
            data={characters}
            keyExtractor={(item) => item.id}
            ItemSeparatorComponent={() => <View style={{ height: SPACING.sm }} />}
            renderItem={({ item }: { item: Character }) => {
              const isSelected = item.id === currentCharacterId
              return (
                <TouchableOpacity
                  style={[
                    styles.row,
                    {
                      backgroundColor: isSelected ? c.goldMid + '18' : c.bg,
                      borderColor: isSelected ? c.goldMid + '55' : c.border,
                      borderRadius: b.md,
                    },
                  ]}
                  onPress={() => onSelect(item.id)}
                  disabled={isPending}
                  activeOpacity={0.7}
                >
                  {/* Initials avatar */}
                  <View style={[styles.avatar, { backgroundColor: c.accent + '22', borderColor: c.accent + '44' }]}>
                    <Text style={[styles.avatarText, { color: c.goldMid, fontFamily: theme.fonts.heading.family }]}>
                      {item.name.slice(0, 2).toUpperCase()}
                    </Text>
                  </View>

                  <View style={styles.rowInfo}>
                    <Text
                      style={[styles.rowName, { color: isSelected ? c.goldMid : c.text, fontFamily: theme.fonts.body.family }]}
                      numberOfLines={1}
                    >
                      {item.name}
                    </Text>
                    <Text
                      style={[styles.rowSub, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}
                      numberOfLines={1}
                    >
                      {[item.type === 'pc' ? `Level ${item.level}` : 'NPC', item.race, item.class]
                        .filter(Boolean)
                        .join(' · ')}
                    </Text>
                  </View>

                  {isSelected && (
                    <Text style={[styles.checkmark, { color: c.goldMid }]}>✦</Text>
                  )}
                </TouchableOpacity>
              )
            }}
            ListFooterComponent={
              currentCharacterId ? (
                <TouchableOpacity
                  style={[styles.removeBtn, { borderColor: c.danger + '44', borderRadius: b.md, marginTop: SPACING.sm }]}
                  onPress={() => onSelect(null)}
                  disabled={isPending}
                >
                  <Text style={[styles.removeBtnText, { color: c.danger, fontFamily: theme.fonts.body.family }]}>
                    Remove Character Assignment
                  </Text>
                </TouchableOpacity>
              ) : null
            }
          />
        )}

        {isPending && (
          <View style={[styles.pendingOverlay, { backgroundColor: c.bg + 'cc', borderRadius: b.xl }]}>
            <ActivityIndicator color={c.goldMid} />
          </View>
        )}
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  backdrop:       { flex: 1, backgroundColor: 'rgba(0,0,0,0.65)' },
  sheet:          { maxHeight: '70%', borderTopWidth: 1, borderLeftWidth: 1, borderRightWidth: 1, paddingHorizontal: SPACING.xl, paddingTop: SPACING.md, paddingBottom: SPACING.xxxl },
  handle:         { width: 40, height: 4, borderRadius: 2, alignSelf: 'center', marginBottom: SPACING.lg, opacity: 0.35 },
  title:          { fontSize: 20, fontWeight: '700', marginBottom: SPACING.xs },
  sub:            { fontSize: 13, marginBottom: SPACING.lg },
  center:         { paddingVertical: SPACING.xxxl, alignItems: 'center', gap: SPACING.md },
  emptyIcon:      { fontSize: 36 },
  emptyText:      { fontSize: 13, textAlign: 'center', lineHeight: 20 },
  row:            { flexDirection: 'row', alignItems: 'center', borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm + 2 },
  avatar:         { width: 40, height: 40, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginRight: SPACING.md },
  avatarText:     { fontSize: 14, fontWeight: '700' },
  rowInfo:        { flex: 1 },
  rowName:        { fontSize: 14, fontWeight: '600' },
  rowSub:         { fontSize: 11, marginTop: 2, letterSpacing: 0.3 },
  checkmark:      { fontSize: 16, marginLeft: SPACING.sm },
  removeBtn:      { borderWidth: 1, paddingVertical: SPACING.md, alignItems: 'center' },
  removeBtnText:  { fontSize: 13, fontWeight: '600' },
  pendingOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
})
