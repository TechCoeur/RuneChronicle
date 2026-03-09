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
import { useCreateQuest } from '@runechronicle/api'
import type { QuestStatus } from '@runechronicle/types'

const STATUS_OPTIONS: { value: QuestStatus; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Failed' },
  { value: 'hidden', label: 'Hidden' },
]

export default function NewQuestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const createQuest = useCreateQuest()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [questGiver, setQuestGiver] = useState('')
  const [reward, setReward] = useState('')
  const [isMainStory, setIsMainStory] = useState(false)
  const [status, setStatus] = useState<QuestStatus>('active')
  const [notes, setNotes] = useState('')

  async function handleCreate() {
    if (!title.trim()) {
      Alert.alert('Title required', 'Please give this quest a title.')
      return
    }
    try {
      await createQuest.mutateAsync({
        campaign_id: id,
        title: title.trim(),
        description: description.trim() || undefined,
        quest_giver: questGiver.trim() || undefined,
        reward: reward.trim() || undefined,
        is_main_story: isMainStory,
        status,
        notes: notes.trim() || undefined,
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

        <Text className="text-parchment text-2xl font-bold mb-8">New Quest</Text>

        {/* Title */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Title *</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            placeholder="e.g. Recover the Lost Shipment"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={title}
            onChangeText={setTitle}
            maxLength={150}
          />
        </View>

        {/* Description */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Description</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            style={{ minHeight: 120 }}
            placeholder="Quest details and backstory…"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={description}
            onChangeText={setDescription}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Quest Giver */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Quest Giver</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            placeholder="e.g. Gundren Rockseeker"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={questGiver}
            onChangeText={setQuestGiver}
            maxLength={100}
          />
        </View>

        {/* Reward */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Reward</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            placeholder="e.g. 50 gp, magic item"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={reward}
            onChangeText={setReward}
            maxLength={200}
          />
        </View>

        {/* Is Main Story */}
        <View className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-5 flex-row items-center justify-between">
          <View>
            <Text className="text-parchment font-medium">Main Story Quest</Text>
            <Text className="text-parchment/50 text-xs mt-0.5">
              Mark as part of the primary story arc
            </Text>
          </View>
          <Switch
            value={isMainStory}
            onValueChange={setIsMainStory}
            trackColor={{ false: 'rgba(255,255,255,0.1)', true: '#c9a84c' }}
            thumbColor="#fff"
          />
        </View>

        {/* Status */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Status</Text>
          <View className="flex-row flex-wrap gap-2">
            {STATUS_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                className={`px-4 py-2 rounded-lg border ${
                  status === opt.value
                    ? 'bg-gold border-gold'
                    : 'bg-white/5 border-parchment/20'
                }`}
                onPress={() => setStatus(opt.value)}
              >
                <Text
                  className={`text-sm font-medium ${
                    status === opt.value ? 'text-ink' : 'text-parchment/70'
                  }`}
                >
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Notes */}
        <View className="mb-8">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Notes</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            style={{ minHeight: 120 }}
            placeholder="Additional DM notes…"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={notes}
            onChangeText={setNotes}
            multiline
            textAlignVertical="top"
          />
        </View>

        <TouchableOpacity
          className={`rounded-lg py-4 items-center ${
            createQuest.isPending ? 'bg-gold/40' : 'bg-gold'
          }`}
          onPress={handleCreate}
          disabled={createQuest.isPending}
        >
          {createQuest.isPending ? (
            <ActivityIndicator color="#1a0a2e" />
          ) : (
            <Text className="text-ink font-bold text-base">Create Quest</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
