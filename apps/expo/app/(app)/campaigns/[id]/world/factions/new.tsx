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
import { useCreateFaction } from '@runechronicle/api'

export default function NewFactionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const createFaction = useCreateFaction()

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [alignment, setAlignment] = useState('')
  const [isRevealed, setIsRevealed] = useState(false)

  async function handleCreate() {
    if (!name.trim()) {
      Alert.alert('Name required', 'Please give this faction a name.')
      return
    }
    try {
      await createFaction.mutateAsync({
        campaign_id: id,
        name: name.trim(),
        description: description.trim() || undefined,
        alignment: alignment.trim() || undefined,
        is_revealed: isRevealed,
      })
      router.back()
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
        <TouchableOpacity className="mb-6" onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>

        <Text className="text-parchment text-2xl font-bold mb-8">New Faction</Text>

        {/* Name */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Name *</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            placeholder="e.g. The Zhentarim"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={name}
            onChangeText={setName}
            maxLength={100}
          />
        </View>

        {/* Description */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Description</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            style={{ minHeight: 150 }}
            placeholder="Describe this faction…"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={description}
            onChangeText={setDescription}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Alignment */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Alignment</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            placeholder="e.g. Lawful Evil, Neutral Good"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={alignment}
            onChangeText={setAlignment}
            maxLength={50}
          />
        </View>

        {/* Is Revealed */}
        <View className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-8 flex-row items-center justify-between">
          <View>
            <Text className="text-parchment font-medium">Revealed to Players</Text>
            <Text className="text-parchment/50 text-xs mt-0.5">
              Players can see this faction
            </Text>
          </View>
          <Switch
            value={isRevealed}
            onValueChange={setIsRevealed}
            trackColor={{ false: 'rgba(255,255,255,0.1)', true: '#c9a84c' }}
            thumbColor="#fff"
          />
        </View>

        <TouchableOpacity
          className={`rounded-lg py-4 items-center ${
            createFaction.isPending ? 'bg-gold/40' : 'bg-gold'
          }`}
          onPress={handleCreate}
          disabled={createFaction.isPending}
        >
          {createFaction.isPending ? (
            <ActivityIndicator color="#1a0a2e" />
          ) : (
            <Text className="text-ink font-bold text-base">Create Faction</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
