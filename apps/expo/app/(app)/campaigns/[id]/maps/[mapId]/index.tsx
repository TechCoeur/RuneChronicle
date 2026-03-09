import { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useMap, useMapPins, useAddMapPin, useRemoveMapPin } from '@runechronicle/api'
import type { MapPin, MapType } from '@runechronicle/types'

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
}: {
  pin: MapPin
  onDelete: () => void
}) {
  return (
    <View className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-3">
      <View className="flex-row items-start justify-between">
        <View className="flex-1 mr-3">
          <View className="flex-row items-center gap-2 mb-1">
            <Ionicons name="location" size={14} color="#c9a84c" />
            <Text className="text-parchment font-semibold text-sm">{pin.label}</Text>
          </View>
          {pin.description ? (
            <Text className="text-parchment/60 text-sm leading-snug">{pin.description}</Text>
          ) : null}
          <Text className="text-parchment/30 text-xs mt-1.5">
            Position: {pin.x_pct.toFixed(0)}%, {pin.y_pct.toFixed(0)}%
          </Text>
        </View>
        <TouchableOpacity onPress={onDelete} className="p-1">
          <Ionicons name="trash-outline" size={16} color="#EF4444" />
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
}

function AddPinModal({ visible, mapId, onClose, onAdd, loading }: AddPinModalProps) {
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

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleClose}>
      <View className="flex-1 justify-end bg-black/60">
        <View className="bg-[#1a0a2e] rounded-t-2xl px-5 pt-6 pb-10 border-t border-parchment/10">
          <View className="flex-row items-center justify-between mb-5">
            <Text className="text-parchment text-lg font-bold">Add Pin</Text>
            <TouchableOpacity onPress={handleClose}>
              <Ionicons name="close" size={22} color="rgba(245,230,200,0.6)" />
            </TouchableOpacity>
          </View>

          {/* Label */}
          <View className="mb-4">
            <Text className="text-parchment/70 text-sm mb-1.5 font-medium">Label *</Text>
            <TextInput
              className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
              placeholder="e.g. Tavern"
              placeholderTextColor="rgba(245,230,200,0.3)"
              value={label}
              onChangeText={setLabel}
              maxLength={80}
            />
          </View>

          {/* Description */}
          <View className="mb-4">
            <Text className="text-parchment/70 text-sm mb-1.5 font-medium">Description</Text>
            <TextInput
              className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
              style={{ minHeight: 80 }}
              placeholder="Notes about this location…"
              placeholderTextColor="rgba(245,230,200,0.3)"
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Position */}
          <View className="flex-row gap-3 mb-6">
            <View className="flex-1">
              <Text className="text-parchment/70 text-sm mb-1.5 font-medium">X % (0-100)</Text>
              <TextInput
                className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
                placeholder="50"
                placeholderTextColor="rgba(245,230,200,0.3)"
                value={xStr}
                onChangeText={setXStr}
                keyboardType="decimal-pad"
              />
            </View>
            <View className="flex-1">
              <Text className="text-parchment/70 text-sm mb-1.5 font-medium">Y % (0-100)</Text>
              <TextInput
                className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
                placeholder="50"
                placeholderTextColor="rgba(245,230,200,0.3)"
                value={yStr}
                onChangeText={setYStr}
                keyboardType="decimal-pad"
              />
            </View>
          </View>

          <TouchableOpacity
            className={`rounded-lg py-4 items-center ${loading ? 'bg-gold/40' : 'bg-gold'}`}
            onPress={handleAdd}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#1a0a2e" />
            ) : (
              <Text className="text-ink font-bold text-base">Add Pin</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  )
}

export default function MapViewerScreen() {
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
      <View className="flex-1 bg-[#0f0520] items-center justify-center">
        <ActivityIndicator color="#c9a84c" />
      </View>
    )
  }

  if (!map) {
    return (
      <View className="flex-1 bg-[#0f0520] items-center justify-center px-8">
        <Text className="text-parchment/60 text-base text-center">Map not found.</Text>
      </View>
    )
  }

  return (
    <>
      <ScrollView className="flex-1 bg-[#0f0520]" showsVerticalScrollIndicator={false}>
        {/* Top bar */}
        <View className="px-5 pt-5 pb-4 flex-row items-center justify-between">
          <TouchableOpacity onPress={() => router.back()}>
            <Text className="text-gold text-sm">← Back</Text>
          </TouchableOpacity>
          <View
            style={{ backgroundColor: TYPE_COLORS[map.type as MapType] + '33' }}
            className="rounded-full px-3 py-1"
          >
            <Text style={{ color: TYPE_COLORS[map.type as MapType] }} className="text-xs font-semibold">
              {TYPE_LABELS[map.type as MapType]}
            </Text>
          </View>
        </View>

        <View className="px-5 pb-8">
          {/* Map name */}
          <Text className="text-parchment text-2xl font-bold mb-4">{map.name}</Text>

          {/* Map image */}
          {map.image_url ? (
            <View className="mb-5 rounded-xl overflow-hidden border border-parchment/10">
              <Image
                source={{ uri: map.image_url }}
                style={{ width: '100%', height: 240 }}
                resizeMode="contain"
              />
            </View>
          ) : (
            <View className="mb-5 rounded-xl border border-parchment/10 border-dashed bg-white/5 h-48 items-center justify-center">
              <Ionicons name="map-outline" size={48} color="rgba(245,230,200,0.2)" />
              <Text className="text-parchment/30 text-sm mt-2">No image uploaded</Text>
            </View>
          )}

          {/* Notes */}
          {map.notes && (
            <View className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-5">
              <Text className="text-parchment/50 text-xs font-medium uppercase tracking-wider mb-2">
                Notes
              </Text>
              <Text className="text-parchment text-base leading-relaxed">{map.notes}</Text>
            </View>
          )}

          {/* Pins section */}
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-parchment text-base font-semibold">
              Pins {pins ? `(${pins.length})` : ''}
            </Text>
            <TouchableOpacity
              className="flex-row items-center gap-1.5 bg-gold/20 rounded-lg px-3 py-1.5"
              onPress={() => setShowPinModal(true)}
            >
              <Ionicons name="add" size={16} color="#c9a84c" />
              <Text className="text-gold text-sm font-medium">Add Pin</Text>
            </TouchableOpacity>
          </View>

          {loadingPins ? (
            <View className="py-8 items-center">
              <ActivityIndicator color="#c9a84c" />
            </View>
          ) : !pins || pins.length === 0 ? (
            <View className="bg-white/5 rounded-xl p-6 border border-parchment/10 items-center">
              <Ionicons name="location-outline" size={36} color="rgba(245,230,200,0.2)" />
              <Text className="text-parchment/40 text-sm mt-2 text-center">
                No pins yet. Tap "Add Pin" to mark a location.
              </Text>
            </View>
          ) : (
            pins.map((pin: MapPin) => (
              <PinCard key={pin.id} pin={pin} onDelete={() => handleDeletePin(pin)} />
            ))
          )}
        </View>
      </ScrollView>

      <AddPinModal
        visible={showPinModal}
        mapId={mapId}
        onClose={() => setShowPinModal(false)}
        onAdd={handleAddPin}
        loading={addPin.isPending}
      />
    </>
  )
}
