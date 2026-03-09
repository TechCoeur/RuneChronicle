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
import { useQuest, useUpdateQuest, useDeleteQuest } from '@runechronicle/api'
import type { QuestStatus } from '@runechronicle/types'

const STATUS_OPTIONS: { value: QuestStatus; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Completed' },
  { value: 'failed', label: 'Failed' },
  { value: 'hidden', label: 'Hidden' },
]

export default function EditQuestScreen() {
  const { id, questId } = useLocalSearchParams<{ id: string; questId: string }>()
  const { data: quest, isLoading } = useQuest(questId)
  const updateQuest = useUpdateQuest()
  const deleteQuest = useDeleteQuest()

  const [title, setTitle] = useState<string | null>(null)
  const [description, setDescription] = useState<string | null>(null)
  const [questGiver, setQuestGiver] = useState<string | null>(null)
  const [reward, setReward] = useState<string | null>(null)
  const [isMainStory, setIsMainStory] = useState<boolean | null>(null)
  const [status, setStatus] = useState<QuestStatus | null>(null)
  const [notes, setNotes] = useState<string | null>(null)

  const currentTitle = title ?? quest?.title ?? ''
  const currentDescription = description ?? quest?.description ?? ''
  const currentQuestGiver = questGiver ?? quest?.quest_giver ?? ''
  const currentReward = reward ?? quest?.reward ?? ''
  const currentIsMainStory = isMainStory ?? quest?.is_main_story ?? false
  const currentStatus = status ?? quest?.status ?? 'active'
  const currentNotes = notes ?? quest?.notes ?? ''

  async function handleSave() {
    if (!currentTitle.trim()) {
      Alert.alert('Title required', 'Please give this quest a title.')
      return
    }
    try {
      await updateQuest.mutateAsync({
        id: questId,
        input: {
          title: currentTitle.trim(),
          description: currentDescription.trim() || undefined,
          quest_giver: currentQuestGiver.trim() || undefined,
          reward: currentReward.trim() || undefined,
          is_main_story: currentIsMainStory,
          status: currentStatus,
          notes: currentNotes.trim() || undefined,
        },
      })
      router.back()
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  function handleDelete() {
    Alert.alert(
      'Delete Quest',
      'Are you sure you want to delete this quest? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteQuest.mutateAsync({ id: questId, campaignId: id })
              router.back()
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

        <Text className="text-parchment text-2xl font-bold mb-8">Edit Quest</Text>

        {/* Title */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Title *</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            placeholder="Quest title"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={currentTitle}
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
            placeholder="Quest details…"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={currentDescription}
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
            placeholder="NPC name"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={currentQuestGiver}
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
            value={currentReward}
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
            value={currentIsMainStory}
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
                  currentStatus === opt.value
                    ? 'bg-gold border-gold'
                    : 'bg-white/5 border-parchment/20'
                }`}
                onPress={() => setStatus(opt.value)}
              >
                <Text
                  className={`text-sm font-medium ${
                    currentStatus === opt.value ? 'text-ink' : 'text-parchment/70'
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
            placeholder="Additional notes…"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={currentNotes}
            onChangeText={setNotes}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Save */}
        <TouchableOpacity
          className={`rounded-lg py-4 items-center mb-4 ${
            updateQuest.isPending ? 'bg-gold/40' : 'bg-gold'
          }`}
          onPress={handleSave}
          disabled={updateQuest.isPending}
        >
          {updateQuest.isPending ? (
            <ActivityIndicator color="#1a0a2e" />
          ) : (
            <Text className="text-ink font-bold text-base">Save Changes</Text>
          )}
        </TouchableOpacity>

        {/* Delete */}
        <TouchableOpacity
          className="rounded-lg py-4 items-center border border-red-500/40"
          onPress={handleDelete}
          disabled={deleteQuest.isPending}
        >
          <Text className="text-red-400 font-medium text-base">Delete Quest</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
