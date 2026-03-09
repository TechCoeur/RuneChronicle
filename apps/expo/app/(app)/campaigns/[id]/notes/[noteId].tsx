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
import { Ionicons } from '@expo/vector-icons'
import { useNote, useUpdateNote, useDeleteNote } from '@runechronicle/api'

export default function NoteDetailScreen() {
  const { id, noteId } = useLocalSearchParams<{ id: string; noteId: string }>()
  const { data: note, isLoading } = useNote(noteId)
  const updateNote = useUpdateNote()
  const deleteNote = useDeleteNote()

  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState<string | null>(null)
  const [content, setContent] = useState<string | null>(null)
  const [isShared, setIsShared] = useState<boolean | null>(null)

  const currentTitle = title ?? note?.title ?? ''
  const currentContent = content ?? note?.content ?? ''
  const currentIsShared = isShared ?? note?.is_shared ?? false

  function startEditing() {
    setTitle(note?.title ?? '')
    setContent(note?.content ?? '')
    setIsShared(note?.is_shared ?? false)
    setIsEditing(true)
  }

  function cancelEditing() {
    setTitle(null)
    setContent(null)
    setIsShared(null)
    setIsEditing(false)
  }

  async function handleSave() {
    if (!currentTitle.trim()) {
      Alert.alert('Title required', 'Please give this note a title.')
      return
    }
    try {
      await updateNote.mutateAsync({
        id: noteId,
        input: {
          title: currentTitle.trim(),
          content: currentContent.trim() || undefined,
          is_shared: currentIsShared,
        },
      })
      setIsEditing(false)
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  function handleDelete() {
    Alert.alert(
      'Delete Note',
      `Delete "${note?.title}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteNote.mutateAsync({ id: noteId, campaignId: id })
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

  if (!note) {
    return (
      <View className="flex-1 bg-[#0f0520] items-center justify-center px-8">
        <Text className="text-parchment/60 text-base text-center">Note not found.</Text>
      </View>
    )
  }

  if (isEditing) {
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
          <View className="flex-row items-center justify-between mb-6">
            <TouchableOpacity onPress={cancelEditing}>
              <Text className="text-gold text-sm">← Cancel</Text>
            </TouchableOpacity>
            <Text className="text-parchment font-semibold">Edit Note</Text>
            <View style={{ width: 60 }} />
          </View>

          {/* Title */}
          <View className="mb-5">
            <Text className="text-parchment/70 text-sm mb-2 font-medium">Title *</Text>
            <TextInput
              className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
              value={currentTitle}
              onChangeText={setTitle}
              maxLength={150}
            />
          </View>

          {/* Content */}
          <View className="mb-5">
            <Text className="text-parchment/70 text-sm mb-2 font-medium">Content</Text>
            <TextInput
              className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
              style={{ minHeight: 250 }}
              placeholder="Write your note here…"
              placeholderTextColor="rgba(245,230,200,0.3)"
              value={currentContent}
              onChangeText={setContent}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Share toggle */}
          <View className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-8 flex-row items-center justify-between">
            <View>
              <Text className="text-parchment font-medium">Share with Players</Text>
              <Text className="text-parchment/50 text-xs mt-0.5">
                When enabled, players can read this note
              </Text>
            </View>
            <Switch
              value={currentIsShared}
              onValueChange={setIsShared}
              trackColor={{ false: 'rgba(255,255,255,0.1)', true: '#c9a84c' }}
              thumbColor="#fff"
            />
          </View>

          <TouchableOpacity
            className={`rounded-lg py-4 items-center mb-4 ${
              updateNote.isPending ? 'bg-gold/40' : 'bg-gold'
            }`}
            onPress={handleSave}
            disabled={updateNote.isPending}
          >
            {updateNote.isPending ? (
              <ActivityIndicator color="#1a0a2e" />
            ) : (
              <Text className="text-ink font-bold text-base">Save Changes</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            className="rounded-lg py-4 items-center border border-red-500/40"
            onPress={handleDelete}
          >
            <Text className="text-red-400 font-medium text-base">Delete Note</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    )
  }

  // View mode
  return (
    <ScrollView className="flex-1 bg-[#0f0520]" showsVerticalScrollIndicator={false}>
      <View className="px-5 pt-5 pb-4 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>
        <View className="flex-row items-center gap-3">
          <TouchableOpacity onPress={startEditing}>
            <Ionicons name="pencil-outline" size={22} color="#c9a84c" />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleDelete}>
            <Ionicons name="trash-outline" size={22} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>

      <View className="px-5 pb-8">
        <View className="flex-row items-center gap-2 mb-2 flex-wrap">
          <Text className="text-parchment text-2xl font-bold flex-1">{note.title}</Text>
        </View>

        <View className="flex-row gap-2 mb-5">
          {note.is_shared ? (
            <View className="bg-sky-500/20 rounded-full px-3 py-1">
              <Text className="text-sky-400 text-xs">Shared with Players</Text>
            </View>
          ) : (
            <View className="bg-amber-500/20 rounded-full px-3 py-1">
              <Text className="text-amber-400 text-xs">DM Only</Text>
            </View>
          )}
          <Text className="text-parchment/30 text-xs self-center">
            {new Date(note.updated_at).toLocaleDateString()}
          </Text>
        </View>

        <View className="bg-white/5 rounded-xl p-4 border border-parchment/10">
          {note.content ? (
            <Text className="text-parchment text-base leading-relaxed">{note.content}</Text>
          ) : (
            <Text className="text-parchment/40 text-sm italic">No content written yet.</Text>
          )}
        </View>
      </View>
    </ScrollView>
  )
}
