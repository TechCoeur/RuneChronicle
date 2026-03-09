import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import { Ionicons } from '@expo/vector-icons'
import { useCreateMap, useUploadMapImage } from '@runechronicle/api'
import type { MapType } from '@runechronicle/types'

const MAP_TYPES: { value: MapType; label: string; icon: React.ComponentProps<typeof Ionicons>['name'] }[] = [
  { value: 'world', label: 'World', icon: 'globe-outline' },
  { value: 'regional', label: 'Regional', icon: 'map-outline' },
  { value: 'dungeon', label: 'Dungeon', icon: 'grid-outline' },
]

export default function NewMapScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const createMap = useCreateMap()
  const uploadMapImage = useUploadMapImage()

  const [name, setName] = useState('')
  const [mapType, setMapType] = useState<MapType>('world')
  const [notes, setNotes] = useState('')
  const [imageUri, setImageUri] = useState<string | null>(null)
  const [imageFilename, setImageFilename] = useState<string | null>(null)

  async function handlePickImage() {
    const permResult = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!permResult.granted) {
      Alert.alert('Permission required', 'Please allow access to your photo library.')
      return
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.8,
    })
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0]
      setImageUri(asset.uri)
      const filename = asset.fileName ?? `map-${Date.now()}.jpg`
      setImageFilename(filename)
    }
  }

  async function handleCreate() {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please give this map a name.')
      return
    }
    try {
      let imageUrl: string | undefined
      if (imageUri && imageFilename) {
        imageUrl = await uploadMapImage.mutateAsync({
          campaignId: id,
          uri: imageUri,
          filename: imageFilename,
        })
      }
      await createMap.mutateAsync({
        campaign_id: id,
        name: name.trim(),
        type: mapType,
        image_url: imageUrl,
        notes: notes.trim() || undefined,
      })
      router.back()
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  const isSubmitting = createMap.isPending || uploadMapImage.isPending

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
        <TouchableOpacity className="mb-6" onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>

        <Text className="text-parchment text-2xl font-bold mb-8">New Map</Text>

        {/* Name */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Name *</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            placeholder="e.g. The Sword Coast"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={name}
            onChangeText={setName}
            maxLength={100}
          />
        </View>

        {/* Map Type */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Type</Text>
          <View className="flex-row gap-2">
            {MAP_TYPES.map((t) => (
              <TouchableOpacity
                key={t.value}
                className={`flex-1 py-3 rounded-lg items-center border gap-1 ${
                  mapType === t.value
                    ? 'bg-gold border-gold'
                    : 'bg-white/5 border-parchment/20'
                }`}
                onPress={() => setMapType(t.value)}
              >
                <Ionicons
                  name={t.icon}
                  size={18}
                  color={mapType === t.value ? '#1a0a2e' : 'rgba(245,230,200,0.6)'}
                />
                <Text
                  className={`text-xs font-medium ${
                    mapType === t.value ? 'text-ink' : 'text-parchment/60'
                  }`}
                >
                  {t.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Image Picker */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Map Image</Text>
          <TouchableOpacity
            className="bg-white/5 rounded-xl border border-parchment/20 border-dashed items-center justify-center py-6"
            onPress={handlePickImage}
          >
            {imageUri ? (
              <View className="w-full items-center">
                <Image
                  source={{ uri: imageUri }}
                  className="w-full rounded-lg"
                  style={{ height: 180, resizeMode: 'cover' }}
                />
                <Text className="text-gold text-sm mt-3">Tap to change image</Text>
              </View>
            ) : (
              <View className="items-center gap-2">
                <Ionicons name="image-outline" size={36} color="rgba(245,230,200,0.3)" />
                <Text className="text-parchment/50 text-sm">Choose from Library</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Notes */}
        <View className="mb-8">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Notes</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            style={{ minHeight: 120 }}
            placeholder="Notes about this map…"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={notes}
            onChangeText={setNotes}
            multiline
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity
          className={`rounded-lg py-4 items-center ${
            isSubmitting ? 'bg-gold/40' : 'bg-gold'
          }`}
          onPress={handleCreate}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <View className="flex-row items-center gap-2">
              <ActivityIndicator color="#1a0a2e" size="small" />
              <Text className="text-ink font-bold text-base">
                {uploadMapImage.isPending ? 'Uploading…' : 'Creating…'}
              </Text>
            </View>
          ) : (
            <Text className="text-ink font-bold text-base">Create Map</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
