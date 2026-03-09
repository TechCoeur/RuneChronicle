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
import { useCreateNote } from '@runechronicle/api'

export default function NewNoteScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const createNote = useCreateNote()

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [isShared, setIsShared] = useState(false)

  async function handleCreate() {
    if (!title.trim()) {
      Alert.alert('Title required', 'Please give this note a title.')
      return
    }
    try {
      await createNote.mutateAsync({
        campaign_id: id,
        title: title.trim(),
        content: content.trim() || undefined,
        is_shared: isShared,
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

        <Text className="text-parchment text-2xl font-bold mb-8">New Note</Text>

        {/* Title */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Title *</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            placeholder="Note title"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={title}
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
            value={content}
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
            value={isShared}
            onValueChange={setIsShared}
            trackColor={{ false: 'rgba(255,255,255,0.1)', true: '#c9a84c' }}
            thumbColor="#fff"
          />
        </View>

        <TouchableOpacity
          className={`rounded-lg py-4 items-center ${
            createNote.isPending ? 'bg-gold/40' : 'bg-gold'
          }`}
          onPress={handleCreate}
          disabled={createNote.isPending}
        >
          {createNote.isPending ? (
            <ActivityIndicator color="#1a0a2e" />
          ) : (
            <Text className="text-ink font-bold text-base">Create Note</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
