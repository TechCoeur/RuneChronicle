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
} from 'react-native'
import { router } from 'expo-router'
import { useCreateCampaign } from '@runechronicle/api'

export default function NewCampaignScreen() {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const createCampaign = useCreateCampaign()

  async function handleCreate() {
    if (!name.trim()) {
      Alert.alert('Campaign name required', 'Give your campaign a name to proceed.')
      return
    }

    try {
      const campaign = await createCampaign.mutateAsync({
        name: name.trim(),
        description: description.trim() || undefined,
      })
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
        className="flex-1 bg-[#0f0520]"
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
            createCampaign.isPending || !name.trim() ? 'bg-gold/40' : 'bg-gold'
          }`}
          onPress={handleCreate}
          disabled={createCampaign.isPending || !name.trim()}
        >
          <Text className="text-ink font-bold text-base">
            {createCampaign.isPending ? 'Creating…' : 'Create Campaign'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
