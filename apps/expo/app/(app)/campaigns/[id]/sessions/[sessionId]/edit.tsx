import { useEffect, useState } from 'react'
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
import { useSession, useUpdateSession, useDeleteSession } from '@runechronicle/api'
import type { SessionStatus } from '@runechronicle/types'
import { useUserRole } from '@/hooks/useUserRole'

const STATUS_OPTIONS: { value: SessionStatus; label: string }[] = [
  { value: 'planned', label: 'Planned' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

export default function EditSessionScreen() {
  const { id, sessionId } = useLocalSearchParams<{ id: string; sessionId: string }>()
  const { data: session, isLoading } = useSession(sessionId)
  const updateSession = useUpdateSession()
  const deleteSession = useDeleteSession()
  const { isDM, isLoading: isLoadingRole } = useUserRole(id)

  useEffect(() => {
    if (!isLoadingRole && !isDM) {
      router.back()
    }
  }, [isDM, isLoadingRole])

  const [sessionNumber, setSessionNumber] = useState<string | null>(null)
  const [title, setTitle] = useState<string | null>(null)
  const [scheduledAt, setScheduledAt] = useState<string | null>(null)
  const [status, setStatus] = useState<SessionStatus | null>(null)
  const [summary, setSummary] = useState<string | null>(null)
  const [dmNotes, setDmNotes] = useState<string | null>(null)
  const [xpAwarded, setXpAwarded] = useState<string | null>(null)
  const [isRevealed, setIsRevealed] = useState<boolean | null>(null)

  const currentSessionNumber =
    sessionNumber ?? (session?.session_number != null ? String(session.session_number) : '')
  const currentTitle = title ?? session?.title ?? ''
  const currentScheduledAt =
    scheduledAt ??
    (session?.scheduled_at ? session.scheduled_at.split('T')[0] : '')
  const currentStatus = status ?? session?.status ?? 'planned'
  const currentSummary = summary ?? session?.summary ?? ''
  const currentDmNotes = dmNotes ?? session?.dm_notes ?? ''
  const currentXpAwarded =
    xpAwarded ?? (session?.xp_awarded != null ? String(session.xp_awarded) : '0')
  const currentIsRevealed = isRevealed ?? (session?.is_revealed ?? true)

  async function handleSave() {
    try {
      await updateSession.mutateAsync({
        id: sessionId,
        input: {
          session_number: currentSessionNumber ? parseInt(currentSessionNumber, 10) : undefined,
          title: currentTitle.trim() || undefined,
          scheduled_at: currentScheduledAt.trim() || null,
          status: currentStatus,
          summary: currentSummary.trim() || undefined,
          dm_notes: currentDmNotes.trim() || undefined,
          xp_awarded: parseInt(currentXpAwarded, 10) || 0,
          is_revealed: currentIsRevealed,
        },
      })
      router.back()
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  function handleDelete() {
    Alert.alert(
      'Delete Session',
      'Are you sure you want to delete this session? This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteSession.mutateAsync({ id: sessionId, campaignId: id })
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
        <TouchableOpacity className="mb-6" onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Cancel</Text>
        </TouchableOpacity>

        <Text className="text-parchment text-2xl font-bold mb-8">Edit Session</Text>

        {/* Session Number */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Session Number</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            placeholder="e.g. 1"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={currentSessionNumber}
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
            value={currentTitle}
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
            value={currentScheduledAt}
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

        {/* Summary */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Summary</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            style={{ minHeight: 200 }}
            placeholder="What happened this session?"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={currentSummary}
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
            value={currentDmNotes}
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
            value={currentXpAwarded}
            onChangeText={setXpAwarded}
            keyboardType="number-pad"
          />
        </View>

        {/* Visibility */}
        <View className="mb-8 flex-row items-center justify-between bg-white/5 rounded-xl px-4 py-3 border border-parchment/10">
          <View className="flex-1 mr-4">
            <Text className="text-parchment/70 text-sm font-medium">Visible to Players</Text>
            <Text className="text-parchment/40 text-xs mt-0.5">Players can see this session in their view.</Text>
          </View>
          <Switch
            value={currentIsRevealed}
            onValueChange={setIsRevealed}
            trackColor={{ false: 'rgba(255,255,255,0.1)', true: 'rgba(201,168,76,0.5)' }}
            thumbColor={currentIsRevealed ? '#c9a84c' : 'rgba(245,230,200,0.4)'}
          />
        </View>

        {/* Save */}
        <TouchableOpacity
          className={`rounded-lg py-4 items-center mb-4 ${
            updateSession.isPending ? 'bg-gold/40' : 'bg-gold'
          }`}
          onPress={handleSave}
          disabled={updateSession.isPending}
        >
          {updateSession.isPending ? (
            <ActivityIndicator color="#1a0a2e" />
          ) : (
            <Text className="text-ink font-bold text-base">Save Changes</Text>
          )}
        </TouchableOpacity>

        {/* Delete */}
        <TouchableOpacity
          className="rounded-lg py-4 items-center border border-red-500/40"
          onPress={handleDelete}
          disabled={deleteSession.isPending}
        >
          <Text className="text-red-400 font-medium text-base">Delete Session</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
