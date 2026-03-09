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
import { useCreateSession } from '@runechronicle/api'
import type { SessionStatus } from '@runechronicle/types'

const STATUS_OPTIONS: { value: SessionStatus; label: string }[] = [
  { value: 'planned', label: 'Planned' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export default function NewSessionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const createSession = useCreateSession()

  const [sessionNumber, setSessionNumber] = useState('')
  const [title, setTitle] = useState('')
  const [scheduledAt, setScheduledAt] = useState('')
  const [status, setStatus] = useState<SessionStatus>('planned')
  const [summary, setSummary] = useState('')
  const [dmNotes, setDmNotes] = useState('')
  const [xpAwarded, setXpAwarded] = useState('0')

  async function handleCreate() {
    try {
      await createSession.mutateAsync({
        campaign_id: id,
        session_number: sessionNumber ? parseInt(sessionNumber, 10) : undefined,
        title: title.trim() || undefined,
        scheduled_at: scheduledAt.trim() || undefined,
        status,
        summary: summary.trim() || undefined,
        dm_notes: dmNotes.trim() || undefined,
        xp_awarded: parseInt(xpAwarded, 10) || 0,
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

        <Text className="text-parchment text-2xl font-bold mb-8">New Session</Text>

        {/* Session Number */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Session Number</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            placeholder="e.g. 1"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={sessionNumber}
            onChangeText={setSessionNumber}
            keyboardType="number-pad"
          />
        </View>

        {/* Title */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Title</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            placeholder="e.g. The Road to Phandalin"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={title}
            onChangeText={setTitle}
            maxLength={100}
          />
        </View>

        {/* Scheduled Date */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Scheduled Date</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            placeholder="e.g. 2024-03-15"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={scheduledAt}
            onChangeText={setScheduledAt}
          />
        </View>

        {/* Status */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Status</Text>
          <View className="flex-row gap-2">
            {STATUS_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.value}
                className={`flex-1 py-2 rounded-lg items-center border ${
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

        {/* Summary */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Summary</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            style={{ minHeight: 200 }}
            placeholder="What happened this session?"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={summary}
            onChangeText={setSummary}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* DM Notes */}
        <View className="mb-5">
          <View className="flex-row items-center gap-2 mb-2">
            <Text className="text-parchment/70 text-sm font-medium">DM Notes</Text>
            <View className="bg-amber-500/20 rounded px-1.5 py-0.5">
              <Text className="text-amber-400 text-xs">Private</Text>
            </View>
          </View>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            style={{ minHeight: 150 }}
            placeholder="Notes visible only to the DM…"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={dmNotes}
            onChangeText={setDmNotes}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* XP Awarded */}
        <View className="mb-8">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">XP Awarded</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            placeholder="0"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={xpAwarded}
            onChangeText={setXpAwarded}
            keyboardType="number-pad"
          />
        </View>

        <TouchableOpacity
          className={`rounded-lg py-4 items-center ${
            createSession.isPending ? 'bg-gold/40' : 'bg-gold'
          }`}
          onPress={handleCreate}
          disabled={createSession.isPending}
        >
          {createSession.isPending ? (
            <ActivityIndicator color="#1a0a2e" />
          ) : (
            <Text className="text-ink font-bold text-base">Create Session</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
