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
import { useEncounter, useUpdateEncounter } from '@runechronicle/api'

export default function EditEncounterScreen() {
  const { id, encId } = useLocalSearchParams<{ id: string; encId: string }>()
  const { data: encounter, isLoading } = useEncounter(encId)
  const updateEncounter = useUpdateEncounter()

  const [name, setName] = useState<string | null>(null)
  const [notes, setNotes] = useState<string | null>(null)

  const currentName = name ?? encounter?.name ?? ''
  const currentNotes = notes ?? encounter?.notes ?? ''

  async function handleSave() {
    if (!currentName.trim()) {
      Alert.alert('Name required', 'The encounter must have a name.')
      return
    }
    try {
      await updateEncounter.mutateAsync({
        id: encId,
        input: {
          name: currentName.trim(),
          notes: currentNotes.trim() || undefined,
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
        <TouchableOpacity className="mb-6" onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Cancel</Text>
        </TouchableOpacity>

        <Text className="text-parchment text-2xl font-bold mb-8">Edit Encounter</Text>

        {/* Name */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Encounter Name *</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            value={currentName}
            onChangeText={setName}
            maxLength={100}
          />
        </View>

        {/* Notes */}
        <View className="mb-8">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Notes</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20 min-h-[120]"
            value={currentNotes}
            onChangeText={setNotes}
            multiline
            textAlignVertical="top"
            maxLength={1000}
            placeholder="Encounter context, tactics, rewards…"
            placeholderTextColor="rgba(245,230,200,0.3)"
          />
          <Text className="text-parchment/30 text-xs mt-1 text-right">
            {currentNotes.length}/1000
          </Text>
        </View>

        <TouchableOpacity
          className={`rounded-lg py-4 items-center ${
            updateEncounter.isPending ? 'bg-gold/40' : 'bg-gold'
          }`}
          onPress={handleSave}
          disabled={updateEncounter.isPending}
        >
          <Text className="text-[#0f0520] font-bold text-base">
            {updateEncounter.isPending ? 'Saving…' : 'Save Changes'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
