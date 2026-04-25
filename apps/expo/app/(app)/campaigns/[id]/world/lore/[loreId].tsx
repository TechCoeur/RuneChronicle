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
import { Ionicons } from '@expo/vector-icons'
import { useLoreEntries, useUpdateLoreEntry, useDeleteLoreEntry } from '@runechronicle/api'
import type { LoreEntry } from '@runechronicle/types'

export default function LoreDetailScreen() {
  const params = useLocalSearchParams<{ id: string | string[]; loreId: string | string[]; edit?: string | string[] }>()
  const campaignId = (Array.isArray(params.id) ? params.id[0] : params.id) ?? ''
  const loreId = (Array.isArray(params.loreId) ? params.loreId[0] : params.loreId) ?? ''
  const editOnOpen = (Array.isArray(params.edit) ? params.edit[0] : params.edit) === '1'
  const { data: entries, isLoading } = useLoreEntries(campaignId)
  const updateLoreEntry = useUpdateLoreEntry()
  const deleteLoreEntry = useDeleteLoreEntry()

  const entry = entries?.find((e: LoreEntry) => e.id === loreId)

  const [isEditing, setIsEditing] = useState(editOnOpen)
  const [title, setTitle] = useState<string | null>(null)
  const [category, setCategory] = useState<string | null>(null)
  const [content, setContent] = useState<string | null>(null)
  const [isRevealed, setIsRevealed] = useState<boolean | null>(null)

  const currentTitle = title ?? entry?.title ?? ''
  const currentCategory = category ?? entry?.category ?? ''
  const currentContent = content ?? entry?.content ?? ''
  const currentIsRevealed = isRevealed ?? entry?.is_revealed ?? false

  function startEditing() {
    setTitle(entry?.title ?? '')
    setCategory(entry?.category ?? '')
    setContent(entry?.content ?? '')
    setIsRevealed(entry?.is_revealed ?? false)
    setIsEditing(true)
  }

  useEffect(() => {
    if (editOnOpen) startEditing()
  }, [editOnOpen, entry?.id])

  function cancelEditing() {
    setTitle(null)
    setCategory(null)
    setContent(null)
    setIsRevealed(null)
    setIsEditing(false)
  }

  async function handleSave() {
    if (!currentTitle.trim()) {
      Alert.alert('Title required', 'Please give this entry a title.')
      return
    }
    try {
      await updateLoreEntry.mutateAsync({
        id: loreId,
        input: {
          title: currentTitle.trim(),
          category: currentCategory.trim() || undefined,
          content: currentContent.trim() || undefined,
          is_revealed: currentIsRevealed,
        },
      })
      setIsEditing(false)
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  function handleDelete() {
    Alert.alert(
      'Delete Lore Entry',
      `Delete "${entry?.title}"? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteLoreEntry.mutateAsync({ id: loreId, campaignId })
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

  if (!entry) {
    return (
      <View className="flex-1 items-center justify-center px-8">
        <Text className="text-parchment/60 text-base text-center">Lore entry not found.</Text>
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
          className="flex-1"
          contentContainerClassName="p-5"
          keyboardShouldPersistTaps="handled"
        >
          <View className="flex-row items-center justify-between mb-6">
            <TouchableOpacity onPress={cancelEditing}>
              <Text className="text-gold text-sm">← Cancel</Text>
            </TouchableOpacity>
            <Text className="text-parchment font-semibold">Edit Lore</Text>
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

          {/* Category */}
          <View className="mb-5">
            <Text className="text-parchment/70 text-sm mb-2 font-medium">Category</Text>
            <TextInput
              className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
              placeholder="history, religion, geography…"
              placeholderTextColor="rgba(245,230,200,0.3)"
              value={currentCategory}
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
              value={currentContent}
              onChangeText={setContent}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* Is Revealed */}
          <View className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-8 flex-row items-center justify-between">
            <Text className="text-parchment font-medium">Revealed to Players</Text>
            <Switch
              value={currentIsRevealed}
              onValueChange={setIsRevealed}
              trackColor={{ false: 'rgba(255,255,255,0.1)', true: '#c9a84c' }}
              thumbColor="#fff"
            />
          </View>

          <TouchableOpacity
            className={`rounded-lg py-4 items-center mb-4 ${
              updateLoreEntry.isPending ? 'bg-gold/40' : 'bg-gold'
            }`}
            onPress={handleSave}
            disabled={updateLoreEntry.isPending}
          >
            {updateLoreEntry.isPending ? (
              <ActivityIndicator color="#1a0a2e" />
            ) : (
              <Text className="text-ink font-bold text-base">Save Changes</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            className="rounded-lg py-4 items-center border border-red-500/40"
            onPress={handleDelete}
          >
            <Text className="text-red-400 font-medium text-base">Delete Entry</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    )
  }

  // View mode
  return (
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
      <View className="px-5 pt-5 pb-4 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={startEditing}>
          <Ionicons name="pencil-outline" size={22} color="#c9a84c" />
        </TouchableOpacity>
      </View>

      <View className="px-5 pb-8">
        <Text className="text-parchment text-2xl font-bold mb-2">{entry.title}</Text>

        <View className="flex-row gap-2 mb-5 flex-wrap">
          {entry.category ? (
            <View className="bg-white/10 rounded-full px-3 py-1">
              <Text className="text-parchment/60 text-xs capitalize">{entry.category}</Text>
            </View>
          ) : null}
          {entry.is_revealed ? (
            <View className="bg-emerald-500/20 rounded-full px-3 py-1">
              <Text className="text-emerald-400 text-xs">Revealed</Text>
            </View>
          ) : (
            <View className="bg-white/10 rounded-full px-3 py-1">
              <Text className="text-parchment/40 text-xs">Hidden</Text>
            </View>
          )}
        </View>

        <View className="bg-white/5 rounded-xl p-4 border border-parchment/10">
          <Text className="text-parchment/50 text-xs font-medium uppercase tracking-wider mb-2">
            Content
          </Text>
          {entry.content ? (
            <Text className="text-parchment text-base leading-relaxed">{entry.content}</Text>
          ) : (
            <Text className="text-parchment/40 text-sm italic">No content written yet.</Text>
          )}
        </View>
      </View>
    </ScrollView>
  )
}
