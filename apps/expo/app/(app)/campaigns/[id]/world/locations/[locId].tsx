import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Switch,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useLocations, useUpdateLocation, useDeleteLocation } from '@runechronicle/api'
import type { Location } from '@runechronicle/types'

export default function LocationDetailScreen() {
  const { id, locId } = useLocalSearchParams<{ id: string; locId: string }>()
  const { data: locations, isLoading } = useLocations(id)
  const updateLocation = useUpdateLocation()
  const deleteLocation = useDeleteLocation()

  const location = locations?.find((l: Location) => l.id === locId)

  const [isEditing, setIsEditing] = useState(false)
  const [name, setName] = useState<string | null>(null)
  const [type, setType] = useState<string | null>(null)
  const [description, setDescription] = useState<string | null>(null)
  const [isRevealed, setIsRevealed] = useState<boolean | null>(null)

  const currentName = name ?? location?.name ?? ''
  const currentType = type ?? location?.type ?? ''
  const currentDescription = description ?? location?.description ?? ''
  const currentIsRevealed = isRevealed ?? location?.is_revealed ?? false

  function startEditing() {
    setName(location?.name ?? '')
    setType(location?.type ?? '')
    setDescription(location?.description ?? '')
    setIsRevealed(location?.is_revealed ?? false)
    setIsEditing(true)
  }

  function cancelEditing() {
    setName(null)
    setType(null)
    setDescription(null)
    setIsRevealed(null)
    setIsEditing(false)
  }

  async function handleSave() {
    if (!currentName.trim()) {
      Alert.alert('Name required', 'Please give this location a name.')
      return
    }
    try {
      await updateLocation.mutateAsync({
        id: locId,
        input: {
          name: currentName.trim(),
          type: currentType.trim() || undefined,
          description: currentDescription.trim() || undefined,
          is_revealed: currentIsRevealed,
        },
      })
      setIsEditing(false)
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  function handleDelete() {
    Alert.alert(
      'Delete Location',
      `Delete "${location?.name}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteLocation.mutateAsync({ id: locId, campaignId: id })
              router.back()
            } catch (err) {
              Alert.alert('Error', (err as Error).message)
            }
          },
        },
      ]
    )
  }

  if (isLoading) {
    return (
      <View className="flex-1 bg-[#0f0520] items-center justify-center">
        <ActivityIndicator color="#c9a84c" />
      </View>
    )
  }

  if (!location) {
    return (
      <View className="flex-1 bg-[#0f0520] items-center justify-center px-8">
        <Text className="text-parchment/60 text-base text-center">Location not found.</Text>
      </View>
    )
  }

  if (isEditing) {
    return (
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          className="flex-1 bg-[#0f0520]"
          contentContainerClassName="p-5"
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-row items-center justify-between mb-6">
            <TouchableOpacity onPress={cancelEditing}>
              <Text className="text-gold text-sm">← Cancel</Text>
            </TouchableOpacity>
            <Text className="text-parchment font-semibold">Edit Location</Text>
            <View style={{ width: 60 }} />
          </View>

          {/* Name */}
          <View className="mb-5">
            <Text className="text-parchment/70 text-sm mb-2 font-medium">Name *</Text>
            <TextInput
              className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
              value={currentName}
              onChangeText={setName}
              maxLength={100}
            />
          </View>

          {/* Type */}
          <View className="mb-5">
            <Text className="text-parchment/70 text-sm mb-2 font-medium">Type</Text>
            <TextInput
              className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
              placeholder="city, town, dungeon, forest…"
              placeholderTextColor="rgba(245,230,200,0.3)"
              value={currentType}
              onChangeText={setType}
              maxLength={50}
            />
          </View>

          {/* Description */}
          <View className="mb-5">
            <Text className="text-parchment/70 text-sm mb-2 font-medium">Description</Text>
            <TextInput
              className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
              style={{ minHeight: 150 }}
              placeholder="Describe this location…"
              placeholderTextColor="rgba(245,230,200,0.3)"
              value={currentDescription}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Is Revealed */}
          <View className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-8 flex-row items-center justify-between">
            <Text className="text-parchment font-medium">Revealed to Players</Text>
            <Switch
              value={currentIsRevealed}
              onValueChange={setIsRevealed}
              trackColor={{ false: 'rgba(255,255,255,0.1)', true: '#c9a84c' }}
              thumbColor="#fff"
            />
          </View>

          <TouchableOpacity
            className={`rounded-lg py-4 items-center mb-4 ${
              updateLocation.isPending ? 'bg-gold/40' : 'bg-gold'
            }`}
            onPress={handleSave}
            disabled={updateLocation.isPending}
          >
            {updateLocation.isPending ? (
              <ActivityIndicator color="#1a0a2e" />
            ) : (
              <Text className="text-ink font-bold text-base">Save Changes</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            className="rounded-lg py-4 items-center border border-red-500/40"
            onPress={handleDelete}
          >
            <Text className="text-red-400 font-medium text-base">Delete Location</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    )
  }

  // View mode
  return (
    <ScrollView className="flex-1 bg-[#0f0520]" showsVerticalScrollIndicator={false}>
      <View className="px-5 pt-5 pb-4 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={startEditing}>
          <Ionicons name="pencil-outline" size={22} color="#c9a84c" />
        </TouchableOpacity>
      </View>

      <View className="px-5 pb-8">
        <Text className="text-parchment text-2xl font-bold mb-2">{location.name}</Text>

        <View className="flex-row gap-2 mb-5 flex-wrap">
          {location.type ? (
            <View className="bg-white/10 rounded-full px-3 py-1">
              <Text className="text-parchment/60 text-xs capitalize">{location.type}</Text>
            </View>
          ) : null}
          {location.is_revealed ? (
            <View className="bg-emerald-500/20 rounded-full px-3 py-1">
              <Text className="text-emerald-400 text-xs">Revealed</Text>
            </View>
          ) : (
            <View className="bg-white/10 rounded-full px-3 py-1">
              <Text className="text-parchment/40 text-xs">Hidden</Text>
            </View>
          )}
        </View>

        <View className="bg-white/5 rounded-xl p-4 border border-parchment/10">
          <Text className="text-parchment/50 text-xs font-medium uppercase tracking-wider mb-2">
            Description
          </Text>
          {location.description ? (
            <Text className="text-parchment text-base leading-relaxed">
              {location.description}
            </Text>
          ) : (
            <Text className="text-parchment/40 text-sm italic">No description yet.</Text>
          )}
        </View>
      </View>
    </ScrollView>
  )
}
