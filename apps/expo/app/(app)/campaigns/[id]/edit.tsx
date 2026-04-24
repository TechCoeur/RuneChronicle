import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Image,
  Switch,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import { Ionicons } from '@expo/vector-icons'
import { useCampaign, useUpdateCampaign, useUploadCampaignImage } from '@runechronicle/api'

export default function EditCampaignScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: campaign, isLoading } = useCampaign(id)
  const updateCampaign = useUpdateCampaign()
  const uploadCampaignImage = useUploadCampaignImage()

  const [name, setName] = useState<string | null>(null)
  const [description, setDescription] = useState<string | null>(null)
  const [isPublicJoin, setIsPublicJoin] = useState<boolean | null>(null)
  const [imageUri, setImageUri] = useState<string | null>(null)
  const [imageFilename, setImageFilename] = useState<string | null>(null)

  // Use fetched values as defaults
  const currentName = name ?? campaign?.name ?? ''
  const currentDescription = description ?? campaign?.description ?? ''
  const currentPublicJoin = isPublicJoin ?? ((campaign?.settings?.join_mode as string | undefined) === 'public')

  async function handlePickImage() {
    const permResult = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!permResult.granted) {
      Alert.alert('Permission required', 'Please allow access to your photo library.')
      return
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.85,
    })
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0]
      setImageUri(asset.uri)
      setImageFilename(asset.fileName ?? `campaign-${Date.now()}.jpg`)
    }
  }

  async function handleSave() {
    if (!currentName.trim()) {
      Alert.alert('Campaign name is required.')
      return
    }
    try {
      let imageUrl: string | undefined
      if (imageUri && imageFilename) {
        imageUrl = await uploadCampaignImage.mutateAsync({
          campaignId: id,
          uri: imageUri,
          filename: imageFilename,
        })
      }
      await updateCampaign.mutateAsync({
        id,
        input: {
          name: currentName.trim(),
          description: currentDescription.trim() || undefined,
          image_url: imageUrl,
          settings: {
            ...(campaign?.settings ?? {}),
            join_mode: currentPublicJoin ? 'public' : 'private',
          },
        },
      })
      router.back()
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator color="#c9a84c" />
      </View>
    )
  }

  return (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        className="flex-1"
        contentContainerClassName="p-5"
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity
          className="flex-row items-center gap-2 mb-6"
          onPress={() => router.back()}
        >
          <Text className="text-gold text-sm">← Cancel</Text>
        </TouchableOpacity>

        <Text className="text-parchment text-2xl font-bold mb-8">Edit Campaign</Text>

        {/* Name */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Campaign Name *</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            value={currentName}
            onChangeText={setName}
            maxLength={100}
          />
        </View>

        {/* Description */}
        <View className="mb-5">
          <View className="flex-row items-center justify-between bg-white/5 rounded-lg border border-parchment/20 px-4 py-3">
            <View className="flex-1 pr-3">
              <Text className="text-parchment/80 text-sm font-medium">Public Join Mode</Text>
              <Text className="text-parchment/50 text-xs mt-1">Anyone with your public URL/QR can join as a Player.</Text>
            </View>
            <Switch
              value={currentPublicJoin}
              onValueChange={setIsPublicJoin}
              trackColor={{ false: 'rgba(245,230,200,0.25)', true: 'rgba(201,168,76,0.7)' }}
              thumbColor={currentPublicJoin ? '#f5e6c8' : '#ddd'}
            />
          </View>
        </View>

        {/* Description */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Campaign Cover</Text>
          <TouchableOpacity
            className="bg-white/5 rounded-xl border border-parchment/20 border-dashed items-center justify-center py-6"
            onPress={handlePickImage}
          >
            {imageUri || campaign?.image_url ? (
              <View className="w-full items-center">
                <Image
                  source={{ uri: imageUri ?? campaign?.image_url ?? '' }}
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

        {/* Description */}
        <View className="mb-8">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Description</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20 min-h-[100]"
            value={currentDescription}
            onChangeText={setDescription}
            multiline
            textAlignVertical="top"
            maxLength={500}
          />
          <Text className="text-parchment/30 text-xs mt-1 text-right">
            {currentDescription.length}/500
          </Text>
        </View>

        <TouchableOpacity
          className={`rounded-lg py-4 items-center ${
            updateCampaign.isPending || uploadCampaignImage.isPending ? 'bg-gold/40' : 'bg-gold'
          }`}
          onPress={handleSave}
          disabled={updateCampaign.isPending || uploadCampaignImage.isPending}
        >
          {updateCampaign.isPending || uploadCampaignImage.isPending ? (
            <View className="flex-row items-center gap-2">
              <ActivityIndicator color="#1a0a2e" size="small" />
              <Text className="text-ink font-bold text-base">
                {uploadCampaignImage.isPending ? 'Uploading…' : 'Saving…'}
              </Text>
            </View>
          ) : (
            <Text className="text-ink font-bold text-base">Save Changes</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
