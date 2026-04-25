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
import { useCreateLoreEntry } from '@runechronicle/api'

export default function NewLoreScreen() {
  const params = useLocalSearchParams<{ id: string | string[] }>()
  const campaignId = (Array.isArray(params.id) ? params.id[0] : params.id) ?? ''
  const createLoreEntry = useCreateLoreEntry()

  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [content, setContent] = useState('')
  const [isRevealed, setIsRevealed] = useState(false)

  async function handleCreate() {
    if (!campaignId) {
      Alert.alert('Error', 'Missing campaign context. Please reopen this page from your campaign.')
      return
    }
    if (!title.trim()) {
      Alert.alert('Title required', 'Please give this lore entry a title.')
      return
    }
    try {
      await createLoreEntry.mutateAsync({
        campaign_id: campaignId,
        title: title.trim(),
        category: category.trim() || undefined,
        content: content.trim() || undefined,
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
        className="flex-1"
        contentContainerClassName="p-5"
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity className="mb-6" onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>

        <Text className="text-parchment text-2xl font-bold mb-8">New Lore Entry</Text>

        {/* Title */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Title *</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            placeholder="e.g. The Fall of Neverwinter"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={title}
            onChangeText={setTitle}
            maxLength={150}
          />
        </View>

        {/* Category */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Category</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            placeholder="e.g. history, religion, geography"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={category}
            onChangeText={setCategory}
            maxLength={50}
          />
        </View>

        {/* Content */}
        <View className="mb-5">
          <Text className="text-parchment/70 text-sm mb-2 font-medium">Content</Text>
          <TextInput
            className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
            style={{ minHeight: 200 }}
            placeholder="Write the lore here…"
            placeholderTextColor="rgba(245,230,200,0.3)"
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Is Revealed */}
        <View className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-8 flex-row items-center justify-between">
          <View>
            <Text className="text-parchment font-medium">Revealed to Players</Text>
            <Text className="text-parchment/50 text-xs mt-0.5">
              Players can read this lore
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
            createLoreEntry.isPending ? 'bg-gold/40' : 'bg-gold'
          }`}
          onPress={handleCreate}
          disabled={createLoreEntry.isPending}
        >
          {createLoreEntry.isPending ? (
            <ActivityIndicator color="#1a0a2e" />
          ) : (
            <Text className="text-ink font-bold text-base">Create Lore Entry</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
