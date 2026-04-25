import { useEffect, useState } from 'react'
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
import { router, useLocalSearchParams } from 'expo-router'
import { useCreateEncounter } from '@runechronicle/api'
import { useUserRole } from '@/hooks/useUserRole'

export default function NewEncounterScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [name, setName] = useState('')
  const [notes, setNotes] = useState('')
  const createEncounter = useCreateEncounter()
  const { isDM, isLoading: isLoadingRole } = useUserRole(id)

  useEffect(() => {
    if (!isLoadingRole && !isDM) router.back()
  }, [isDM, isLoadingRole])

  async function handleCreate() {
    if (!name.trim()) {
      Alert.alert('Name required', 'Give this encounter a name to proceed.')
      return
    }

    try {
      const encounter = await createEncounter.mutateAsync({
        campaign_id: id,
        name: name.trim(),
        notes: notes.trim() || undefined,
      })
      router.replace(`/(app)/campaigns/${id}/combat/${encounter.id}`)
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
        <TouchableOpacity className="mb-6" onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>

        <Text className="text-parchment text-2xl font-bold mb-2">New Encounter</Text>
        <Text className="text-parchment/50 text-sm mb-8">
          Set up your combat encounter before the swords are drawn.
        </Text>

        {/* Name */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Encounter Name *</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            placeholder="Goblin Ambush at Triboar Trail"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={name}
            onChangeText={setName}
            maxLength={100}
          />
        </View>

        {/* Notes */}
        <View className="mb-8">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Notes (optional)</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20 min-h-[120]"
            placeholder="Encounter context, tactics, rewards…"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={notes}
            onChangeText={setNotes}
            multiline
            textAlignVertical="top"
            maxLength={1000}
          />
          <Text className="text-parchment/30 text-xs mt-1 text-right">
            {notes.length}/1000
          </Text>
        </View>

        <TouchableOpacity
          className={`rounded-lg py-4 items-center ${
            createEncounter.isPending || !name.trim() ? 'bg-gold/40' : 'bg-gold'
          }`}
          onPress={handleCreate}
          disabled={createEncounter.isPending || !name.trim()}
        >
          <Text className="text-[#0f0520] font-bold text-base">
            {createEncounter.isPending ? 'Creating…' : 'Create Encounter'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
