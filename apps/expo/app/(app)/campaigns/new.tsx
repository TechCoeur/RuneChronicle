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
  Image,
  ActivityIndicator,
  Switch,
} from 'react-native'
import { router } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import { useCreateCampaign, useUpdateCampaign, useUploadCampaignImage } from '@runechronicle/api'
import { Ionicons } from '@expo/vector-icons'

export default function NewCampaignScreen() {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [isPublicJoin, setIsPublicJoin] = useState(false)
  const [imageUri, setImageUri] = useState<string | null>(null)
  const [imageFilename, setImageFilename] = useState<string | null>(null)
  const createCampaign = useCreateCampaign()
  const updateCampaign = useUpdateCampaign()
  const uploadCampaignImage = useUploadCampaignImage()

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

  async function handleCreate() {
    if (!name.trim()) {
      Alert.alert('Campaign name required', 'Give your campaign a name to proceed.')
      return
    }

    try {
      const campaign = await createCampaign.mutateAsync({
        name: name.trim(),
        description: description.trim() || undefined,
        settings: { join_mode: isPublicJoin ? 'public' : 'private' },
      })
      if (imageUri && imageFilename) {
        const imageUrl = await uploadCampaignImage.mutateAsync({
          campaignId: campaign.id,
          uri: imageUri,
          filename: imageFilename,
        })
        await updateCampaign.mutateAsync({
          id: campaign.id,
          input: { image_url: imageUrl },
        })
      }
      router.replace(`/(app)/campaigns/${campaign.id}`)
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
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
        {/* Back */}
        <TouchableOpacity
          className="flex-row items-center gap-2 mb-6"
          onPress={() => router.back()}
        >
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>

        <Text className="text-parchment text-2xl font-bold mb-2">New Campaign</Text>
        <Text className="text-parchment/50 text-sm mb-8">
          Create a campaign and invite your party.
        </Text>

        {/* Name */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Campaign Name *</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            placeholder="The Lost Mines of Phandelver"
            placeholderTextColor="rgba(245, 230, 200, 0.3)"
            value={name}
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
              value={isPublicJoin}
              onValueChange={setIsPublicJoin}
              trackColor={{ false: 'rgba(245,230,200,0.25)', true: 'rgba(201,168,76,0.7)' }}
              thumbColor={isPublicJoin ? '#f5e6c8' : '#ddd'}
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

        {/* Description */}
        <View className="mb-8">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Description</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20 min-h-[100]"
            placeholder="A brief description of your campaign…"
            placeholderTextColor="rgba(245, 230, 200, 0.3)"
            value={description}
            onChangeText={setDescription}
            multiline
            textAlignVertical="top"
            maxLength={500}
          />
          <Text className="text-parchment/30 text-xs mt-1 text-right">
            {description.length}/500
          </Text>
        </View>

        <TouchableOpacity
          className={`rounded-lg py-4 items-center ${
            createCampaign.isPending || updateCampaign.isPending || uploadCampaignImage.isPending || !name.trim() ? 'bg-gold/40' : 'bg-gold'
          }`}
          onPress={handleCreate}
          disabled={createCampaign.isPending || updateCampaign.isPending || uploadCampaignImage.isPending || !name.trim()}
        >
          {createCampaign.isPending || updateCampaign.isPending || uploadCampaignImage.isPending ? (
            <View className="flex-row items-center gap-2">
              <ActivityIndicator color="#1a0a2e" size="small" />
              <Text className="text-ink font-bold text-base">
                {uploadCampaignImage.isPending ? 'Uploading…' : 'Creating…'}
              </Text>
            </View>
          ) : (
            <Text className="text-ink font-bold text-base">Create Campaign</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
