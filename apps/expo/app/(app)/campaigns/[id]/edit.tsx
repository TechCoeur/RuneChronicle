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
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useCampaign, useUpdateCampaign } from '@runechronicle/api'

export default function EditCampaignScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: campaign, isLoading } = useCampaign(id)
  const updateCampaign = useUpdateCampaign()

  const [name, setName] = useState<string | null>(null)
  const [description, setDescription] = useState<string | null>(null)

  // Use fetched values as defaults
  const currentName = name ?? campaign?.name ?? ''
  const currentDescription = description ?? campaign?.description ?? ''

  async function handleSave() {
    if (!currentName.trim()) {
      Alert.alert('Campaign name is required.')
      return
    }
    try {
      await updateCampaign.mutateAsync({
        id,
        input: {
          name: currentName.trim(),
          description: currentDescription.trim() || undefined,
        },
      })
      router.back()
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  if (isLoading) {
    return (
      <View className="flex-1 bg-[#0f0520] items-center justify-center">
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
        className="flex-1 bg-[#0f0520]"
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
            updateCampaign.isPending ? 'bg-gold/40' : 'bg-gold'
          }`}
          onPress={handleSave}
          disabled={updateCampaign.isPending}
        >
          <Text className="text-ink font-bold text-base">
            {updateCampaign.isPending ? 'Saving…' : 'Save Changes'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
