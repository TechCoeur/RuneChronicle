import { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useMap, useMapPins, useAddMapPin, useRemoveMapPin } from '@runechronicle/api'
import type { MapPin, MapType } from '@runechronicle/types'
import { SPACING } from '@/constants/designTokens'
import { useTheme } from '@/hooks/useTheme'

const TYPE_LABELS: Record<MapType, string> = {
  world: 'World',
  regional: 'Regional',
  dungeon: 'Dungeon',
}

const TYPE_COLORS: Record<MapType, string> = {
  world: '#10B981',
  regional: '#3B82F6',
  dungeon: '#F59E0B',
}

function PinCard({
  pin,
  onDelete,
  c,
  b,
  theme,
}: {
  pin: MapPin
  onDelete: () => void
  c: ReturnType<typeof useTheme>['theme']['colors']
  b: ReturnType<typeof useTheme>['theme']['borders']
  theme: ReturnType<typeof useTheme>['theme']
}) {
  return (
    <View style={[styles.pinCard, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
      <View style={styles.pinCardRow}>
        <View style={styles.pinCardMain}>
          <View style={styles.pinLabelRow}>
            <Ionicons name="location" size={14} color={c.primary} />
            <Text style={[styles.pinLabel, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
              {pin.label}
            </Text>
          </View>
          {pin.description ? (
            <Text style={[styles.pinDesc, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              {pin.description}
            </Text>
          ) : null}
          <Text style={[styles.pinPos, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
            Position: {pin.x_pct.toFixed(0)}%, {pin.y_pct.toFixed(0)}%
          </Text>
        </View>
        <TouchableOpacity onPress={onDelete} style={styles.pinDeleteBtn}>
          <Ionicons name="trash-outline" size={16} color={c.danger} />
        </TouchableOpacity>
      </View>
    </View>
  )
}

interface AddPinModalProps {
  visible: boolean
  mapId: string
  onClose: () => void
  onAdd: (input: { label: string; description: string; x_pct: number; y_pct: number }) => void
  loading: boolean
  c: ReturnType<typeof useTheme>['theme']['colors']
  b: ReturnType<typeof useTheme>['theme']['borders']
  theme: ReturnType<typeof useTheme>['theme']
}

function AddPinModal({ visible, mapId, onClose, onAdd, loading, c, b, theme }: AddPinModalProps) {
  const [label, setLabel] = useState('')
  const [description, setDescription] = useState('')
  const [xStr, setXStr] = useState('50')
  const [yStr, setYStr] = useState('50')

  function handleAdd() {
    if (!label.trim()) {
      Alert.alert('Label required', 'Please give this pin a label.')
      return
    }
    const x = parseFloat(xStr)
    const y = parseFloat(yStr)
    if (isNaN(x) || x < 0 || x > 100 || isNaN(y) || y < 0 || y > 100) {
      Alert.alert('Invalid position', 'X and Y must be between 0 and 100.')
      return
    }
    onAdd({ label: label.trim(), description: description.trim(), x_pct: x, y_pct: y })
  }

  function handleClose() {
    setLabel('')
    setDescription('')
    setXStr('50')
    setYStr('50')
    onClose()
  }

  const inputStyle = [
    styles.modalInput,
    {
      color: c.text,
      backgroundColor: c.surface,
      borderColor: c.border,
      borderRadius: b.md,
      fontFamily: theme.fonts.body.family,
    },
  ]

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View style={styles.modalOverlay}>
        <View style={[styles.modalSheet, { backgroundColor: c.bg, borderTopColor: c.border + '44' }]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
              Add Pin
            </Text>
            <TouchableOpacity onPress={handleClose}>
              <Ionicons name="close" size={22} color={c.textMuted} />
            </TouchableOpacity>
          </View>

          <View style={styles.modalField}>
            <Text style={[styles.modalLabel, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              Label *
            </Text>
            <TextInput
              style={inputStyle}
              placeholder="e.g. Tavern"
              placeholderTextColor={c.textFaint}
              value={label}
              onChangeText={setLabel}
              maxLength={80}
            />
          </View>

          <View style={styles.modalField}>
            <Text style={[styles.modalLabel, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              Description
            </Text>
            <TextInput
              style={[inputStyle, styles.modalTextArea]}
              placeholder="Notes about this location…"
              placeholderTextColor={c.textFaint}
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
            />
          </View>

          <View style={styles.modalPosRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.modalLabel, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                X % (0-100)
              </Text>
              <TextInput
                style={inputStyle}
                placeholder="50"
                placeholderTextColor={c.textFaint}
                value={xStr}
                onChangeText={setXStr}
                keyboardType="decimal-pad"
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.modalLabel, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                Y % (0-100)
              </Text>
              <TextInput
                style={inputStyle}
                placeholder="50"
                placeholderTextColor={c.textFaint}
                value={yStr}
                onChangeText={setYStr}
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          <TouchableOpacity
            style={[
              styles.modalSubmitBtn,
              { backgroundColor: loading ? c.primary + '66' : c.primary, borderRadius: b.md },
            ]}
            onPress={handleAdd}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={[styles.modalSubmitText, { fontFamily: theme.fonts.btn.family }]}>Add Pin</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  )
}

export default function MapViewerScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { id, mapId } = useLocalSearchParams<{ id: string; mapId: string }>()
  const { data: map, isLoading: loadingMap } = useMap(mapId)
  const { data: pins, isLoading: loadingPins } = useMapPins(mapId)
  const addPin = useAddMapPin()
  const removePin = useRemoveMapPin()

  const [showPinModal, setShowPinModal] = useState(false)

  async function handleAddPin(input: {
    label: string
    description: string
    x_pct: number
    y_pct: number
  }) {
    try {
      await addPin.mutateAsync({
        map_id: mapId,
        label: input.label,
        description: input.description || undefined,
        x_pct: input.x_pct,
        y_pct: input.y_pct,
      })
      setShowPinModal(false)
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  function handleDeletePin(pin: MapPin) {
    Alert.alert('Remove Pin', `Remove "${pin.label}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await removePin.mutateAsync({ id: pin.id, mapId })
          } catch (err) {
            Alert.alert('Error', (err as Error).message)
          }
        },
      },
    ])
  }

  if (loadingMap) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg }]}>
        <ActivityIndicator color={c.primary} />
      </View>
    )
  }

  if (!map) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg }]}>
        <Text style={[styles.notFoundText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
          Map not found.
        </Text>
      </View>
    )
  }

  const typeColor = TYPE_COLORS[map.type as MapType]

  return (
    <>
      <View style={[styles.fill, { backgroundColor: c.bg }]}>
        {/* Header */}
        <View
          style={[
            styles.header,
            { backgroundColor: c.surface, borderBottomColor: c.border + '44', borderBottomWidth: 1 },
          ]}
        >
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={c.primary} />
          </TouchableOpacity>
          <Text
            style={[styles.headerTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}
            numberOfLines={1}
          >
            {map.name}
          </Text>
          <View style={styles.headerActions}>
            <TouchableOpacity
              onPress={() => router.push(`/(app)/campaigns/${id}/maps/${mapId}/edit`)}
            >
              <Ionicons name="pencil-outline" size={22} color={c.primary} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView style={styles.fill} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          {/* Type badge */}
          <View style={styles.metaRow}>
            <View style={[styles.typeBadge, { backgroundColor: typeColor + '33', borderRadius: b.full }]}>
              <Text style={[styles.typeBadgeText, { color: typeColor }]}>
                {TYPE_LABELS[map.type as MapType]}
              </Text>
            </View>
          </View>

          {/* Map image */}
          {map.image_url ? (
            <View style={[styles.imageWrap, { borderColor: c.border, borderRadius: b.lg }]}>
              <Image
                source={{ uri: map.image_url }}
                style={styles.mapImage}
                resizeMode="contain"
              />
            </View>
          ) : (
            <View
              style={[
                styles.imagePlaceholder,
                { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface },
              ]}
            >
              <Ionicons name="map-outline" size={48} color={c.textFaint} />
              <Text style={[styles.imagePlaceholderText, { color: c.textFaint, fontFamily: theme.fonts.body.family }]}>
                No image uploaded
              </Text>
            </View>
          )}

          {/* Notes */}
          {map.notes ? (
            <View style={[styles.section, { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg }]}>
              <Text style={[styles.sectionLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
                NOTES
              </Text>
              <Text style={[styles.sectionText, { color: c.text, fontFamily: theme.fonts.body.family }]}>
                {map.notes}
              </Text>
            </View>
          ) : null}

          {/* Pins section */}
          <View style={styles.pinsHeader}>
            <Text style={[styles.pinsTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
              Pins {pins ? `(${pins.length})` : ''}
            </Text>
            <TouchableOpacity
              style={[styles.addPinBtn, { backgroundColor: c.primary + '22', borderRadius: b.md }]}
              onPress={() => setShowPinModal(true)}
            >
              <Ionicons name="add" size={16} color={c.primary} />
              <Text style={[styles.addPinText, { color: c.primary, fontFamily: theme.fonts.btn.family }]}>
                Add Pin
              </Text>
            </TouchableOpacity>
          </View>

          {loadingPins ? (
            <View style={styles.pinsLoading}>
              <ActivityIndicator color={c.primary} />
            </View>
          ) : !pins || pins.length === 0 ? (
            <View
              style={[
                styles.pinsEmpty,
                { backgroundColor: c.surface, borderColor: c.border, borderRadius: b.lg },
              ]}
            >
              <Ionicons name="location-outline" size={36} color={c.textFaint} />
              <Text style={[styles.pinsEmptyText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                No pins yet. Tap "Add Pin" to mark a location.
              </Text>
            </View>
          ) : (
            pins.map((pin: MapPin) => (
              <PinCard
                key={pin.id}
                pin={pin}
                onDelete={() => handleDeletePin(pin)}
                c={c}
                b={b}
                theme={theme}
              />
            ))
          )}
        </ScrollView>
      </View>

      <AddPinModal
        visible={showPinModal}
        mapId={mapId}
        onClose={() => setShowPinModal(false)}
        onAdd={handleAddPin}
        loading={addPin.isPending}
        c={c}
        b={b}
        theme={theme}
      />
    </>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  notFoundText: { fontSize: 16 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  headerTitle: { fontSize: 18, fontWeight: '700', flex: 1, textAlign: 'center', marginHorizontal: 8 },
  headerActions: { flexDirection: 'row', alignItems: 'center' },
  container: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.lg, gap: SPACING.md },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  typeBadge: { paddingHorizontal: 10, paddingVertical: 4 },
  typeBadgeText: { fontSize: 12, fontWeight: '700' },
  imageWrap: { borderWidth: 1, overflow: 'hidden' },
  mapImage: { width: '100%', height: 240 },
  imagePlaceholder: {
    height: 192,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  imagePlaceholderText: { fontSize: 13 },
  section: { borderWidth: 1, padding: SPACING.md, gap: 6 },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8 },
  sectionText: { fontSize: 15, lineHeight: 24 },
  pinsHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pinsTitle: { fontSize: 16, fontWeight: '700' },
  addPinBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6 },
  addPinText: { fontSize: 13, fontWeight: '700' },
  pinsLoading: { paddingVertical: SPACING.xl, alignItems: 'center' },
  pinsEmpty: { borderWidth: 1, padding: SPACING.lg, alignItems: 'center', gap: 8 },
  pinsEmptyText: { fontSize: 13, textAlign: 'center' },
  pinCard: { borderWidth: 1 },
  pinCardRow: { flexDirection: 'row', alignItems: 'flex-start', padding: SPACING.md },
  pinCardMain: { flex: 1, gap: 4, marginRight: 8 },
  pinLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pinLabel: { fontSize: 14, fontWeight: '700' },
  pinDesc: { fontSize: 13, lineHeight: 18 },
  pinPos: { fontSize: 11, marginTop: 4 },
  pinDeleteBtn: { padding: 4 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.6)' },
  modalSheet: {
    borderTopWidth: 1,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xl + 10,
    gap: SPACING.md,
  },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { fontSize: 18, fontWeight: '700' },
  modalField: { gap: 6 },
  modalLabel: { fontSize: 13, fontWeight: '600' },
  modalInput: { borderWidth: 1, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15 },
  modalTextArea: { minHeight: 80 },
  modalPosRow: { flexDirection: 'row', gap: SPACING.md },
  modalSubmitBtn: { minHeight: 50, alignItems: 'center', justifyContent: 'center' },
  modalSubmitText: { color: '#fff', fontSize: 15, fontWeight: '800' },
})
