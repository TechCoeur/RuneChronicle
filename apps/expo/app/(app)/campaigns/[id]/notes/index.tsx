import { useState } from 'react'
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useNotes } from '@runechronicle/api'
import type { CampaignNote } from '@runechronicle/types'

type Tab = 'dm' | 'shared'

function NoteRow({ note, campaignId }: { note: CampaignNote; campaignId: string }) {
  const date = new Date(note.updated_at).toLocaleDateString()
  const preview = note.content?.slice(0, 80) ?? ''

  return (
    <TouchableOpacity
      className="bg-white/5 rounded-xl p-4 border border-parchment/10 mb-3"
      onPress={() => router.push(`/(app)/campaigns/${campaignId}/notes/${note.id}`)}
    >
      <View className="flex-row items-start justify-between mb-1">
        <Text className="text-parchment font-semibold text-base flex-1 mr-2" numberOfLines={1}>
          {note.title}
        </Text>
        {note.is_shared && (
          <View className="bg-sky-500/20 rounded-full px-2 py-0.5">
            <Text className="text-sky-400 text-xs">Shared</Text>
          </View>
        )}
      </View>
      {preview ? (
        <Text className="text-parchment/50 text-sm mt-1" numberOfLines={2}>
          {preview}
          {(note.content?.length ?? 0) > 80 ? '…' : ''}
        </Text>
      ) : null}
      <Text className="text-parchment/30 text-xs mt-2">{date}</Text>
    </TouchableOpacity>
  )
}

export default function NotesListScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data: notes, isLoading } = useNotes(id)
  const [activeTab, setActiveTab] = useState<Tab>('dm')

  const filtered = (notes ?? []).filter((n: CampaignNote) =>
    activeTab === 'dm' ? !n.is_shared : n.is_shared
  )

  const tabs: { key: Tab; label: string }[] = [
    { key: 'dm', label: 'DM Notes' },
    { key: 'shared', label: 'Shared' },
  ]

  return (
    <View className="flex-1 bg-[#0f0520]">
      {/* Header */}
      <View className="px-5 pt-5 pb-4 flex-row items-center justify-between">
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>
        <Text className="text-parchment text-lg font-bold">Notes</Text>
        <TouchableOpacity
          onPress={() => router.push(`/(app)/campaigns/${id}/notes/new`)}
        >
          <Ionicons name="add-circle-outline" size={26} color="#c9a84c" />
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View className="flex-row px-5 gap-2 mb-4">
        {tabs.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            className={`flex-1 py-2 rounded-lg items-center border ${
              activeTab === tab.key
                ? 'bg-gold/20 border-gold/60'
                : 'bg-white/5 border-parchment/10'
            }`}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text
              className={`text-sm font-medium ${
                activeTab === tab.key ? 'text-gold' : 'text-parchment/60'
              }`}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#c9a84c" />
        </View>
      ) : filtered.length === 0 ? (
        <View className="flex-1 items-center justify-center px-8">
          <Ionicons name="document-text-outline" size={48} color="rgba(245,230,200,0.2)" />
          <Text className="text-parchment/40 text-base mt-4 text-center">
            {activeTab === 'dm' ? 'No DM notes yet' : 'No shared notes yet'}
          </Text>
          <Text className="text-parchment/25 text-sm mt-1 text-center">
            Tap + to write a note
          </Text>
        </View>
      ) : (
        <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
          <View className="pb-8">
            {filtered.map((note: CampaignNote) => (
              <NoteRow key={note.id} note={note} campaignId={id} />
            ))}
          </View>
        </ScrollView>
      )}
    </View>
  )
}
