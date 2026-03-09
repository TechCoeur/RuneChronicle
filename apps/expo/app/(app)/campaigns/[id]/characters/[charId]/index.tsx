import { useState } from 'react'
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import {
  useCharacter,
  useCharacterItems,
  useUpdateCharacter,
} from '@runechronicle/api'
import type { CharacterItem } from '@runechronicle/types'
import { StatBlock } from '@/components/StatBlock'
import { HPTracker } from '@/components/HPTracker'

function TypeBadge({ type }: { type: 'pc' | 'npc' }) {
  const color = type === 'pc' ? '#3B82F6' : '#F97316'
  const label = type === 'pc' ? 'Player Character' : 'NPC'
  return (
    <View
      className="rounded-full px-3 py-1 self-start"
      style={{ backgroundColor: `${color}22`, borderWidth: 1, borderColor: `${color}66` }}
    >
      <Text className="text-xs font-semibold" style={{ color }}>
        {label}
      </Text>
    </View>
  )
}

function InfoBadge({ label, value }: { label: string; value: string | number }) {
  return (
    <View className="bg-white/5 rounded-lg px-3 py-2 border border-parchment/10 items-center">
      <Text className="text-parchment/50 text-xs font-medium uppercase tracking-wider mb-0.5">
        {label}
      </Text>
      <Text className="text-parchment font-bold text-base">{value}</Text>
    </View>
  )
}

export default function CharacterSheetScreen() {
  const { id, charId } = useLocalSearchParams<{ id: string; charId: string }>()
  const { data: character, isLoading } = useCharacter(charId)
  const { data: items } = useCharacterItems(charId)
  const updateCharacter = useUpdateCharacter()

  const [localHp, setLocalHp] = useState<number | null>(null)

  function handleHpChange(newHp: number) {
    setLocalHp(newHp)
    updateCharacter.mutate({
      id: charId,
      input: { hp_current: newHp },
    })
  }

  if (isLoading) {
    return (
      <View className="flex-1 bg-[#0f0520] items-center justify-center">
        <ActivityIndicator color="#c9a84c" />
      </View>
    )
  }

  if (!character) {
    return (
      <View className="flex-1 bg-[#0f0520] items-center justify-center">
        <Text className="text-parchment/60">Character not found.</Text>
      </View>
    )
  }

  const displayHp = localHp ?? character.hp_current
  const subtitle = [character.race, character.class].filter(Boolean).join(' · ')

  return (
    <ScrollView className="flex-1 bg-[#0f0520]">
      {/* Header */}
      <View className="px-5 pt-5 pb-6" style={{ backgroundColor: '#1a0a2e' }}>
        <View className="flex-row items-start justify-between mb-4">
          <TouchableOpacity onPress={() => router.back()}>
            <Text className="text-gold text-sm">← Back</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() =>
              router.push(`/(app)/campaigns/${id}/characters/${charId}/edit`)
            }
          >
            <Ionicons name="pencil" size={20} color="#c9a84c" />
          </TouchableOpacity>
        </View>

        {/* Name & subtitle */}
        <View className="flex-row items-center gap-2 mb-1">
          <Text className="text-parchment text-2xl font-bold flex-1" numberOfLines={2}>
            {character.name}
          </Text>
          {!character.is_alive && (
            <Ionicons name="skull" size={20} color="rgba(245,230,200,0.4)" />
          )}
        </View>

        {subtitle ? (
          <Text className="text-parchment/60 text-sm mb-3">
            {character.type === 'pc' && character.level
              ? `Level ${character.level} ${subtitle}`
              : subtitle}
          </Text>
        ) : null}

        <View className="flex-row items-center gap-2 flex-wrap">
          <TypeBadge type={character.type} />
          {!character.is_alive && (
            <View
              className="rounded-full px-3 py-1"
              style={{ backgroundColor: 'rgba(239,68,68,0.15)', borderWidth: 1, borderColor: 'rgba(239,68,68,0.4)' }}
            >
              <Text className="text-xs font-semibold" style={{ color: '#EF4444' }}>
                Deceased
              </Text>
            </View>
          )}
        </View>
      </View>

      <View className="p-5 gap-4">
        {/* HP Tracker */}
        <View className="bg-white/5 rounded-xl p-4 border border-parchment/10">
          <Text className="text-parchment/50 text-xs font-semibold uppercase tracking-wider mb-3">
            Hit Points
          </Text>
          <HPTracker
            current={displayHp}
            max={character.hp_max}
            onHpChange={handleHpChange}
            size="md"
          />
        </View>

        {/* AC & Speed */}
        <View className="flex-row gap-3">
          <View className="flex-1">
            <InfoBadge label="Armor Class" value={character.ac} />
          </View>
          <View className="flex-1">
            <InfoBadge label="Speed" value={`${character.speed} ft`} />
          </View>
          {character.type === 'pc' && character.level > 0 && (
            <View className="flex-1">
              <InfoBadge label="Level" value={character.level} />
            </View>
          )}
        </View>

        {/* Ability Scores */}
        <View className="bg-white/5 rounded-xl border border-parchment/10 overflow-hidden">
          <View className="px-4 pt-4 pb-2">
            <Text className="text-parchment/50 text-xs font-semibold uppercase tracking-wider">
              Ability Scores
            </Text>
          </View>
          <StatBlock stats={character.stats} />
        </View>

        {/* Description */}
        {character.description ? (
          <View className="bg-white/5 rounded-xl p-4 border border-parchment/10">
            <Text className="text-parchment/50 text-xs font-semibold uppercase tracking-wider mb-2">
              Description
            </Text>
            <Text className="text-parchment/80 text-sm leading-relaxed">
              {character.description}
            </Text>
          </View>
        ) : null}

        {/* Background */}
        {character.background ? (
          <View className="bg-white/5 rounded-xl p-4 border border-parchment/10">
            <Text className="text-parchment/50 text-xs font-semibold uppercase tracking-wider mb-2">
              Background
            </Text>
            <Text className="text-parchment/80 text-sm leading-relaxed">
              {character.background}
            </Text>
          </View>
        ) : null}

        {/* Inventory */}
        <View className="bg-white/5 rounded-xl p-4 border border-parchment/10">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-parchment/50 text-xs font-semibold uppercase tracking-wider">
              Inventory {items && items.length > 0 ? `(${items.length})` : ''}
            </Text>
            <TouchableOpacity
              onPress={() =>
                router.push(`/(app)/campaigns/${id}/characters/${charId}/items`)
              }
            >
              <Text className="text-gold text-xs font-semibold">Manage →</Text>
            </TouchableOpacity>
          </View>

          {!items || items.length === 0 ? (
            <Text className="text-parchment/40 text-sm text-center py-4">
              No items in inventory.
            </Text>
          ) : (
            <View className="gap-2">
              {items.slice(0, 5).map((item: CharacterItem) => (
                <View
                  key={item.id}
                  className="flex-row items-center justify-between py-1"
                >
                  <View className="flex-row items-center gap-2 flex-1">
                    {item.is_equipped && (
                      <Ionicons name="shield-checkmark" size={12} color="#c9a84c" />
                    )}
                    <Text className="text-parchment text-sm flex-1" numberOfLines={1}>
                      {item.name}
                    </Text>
                  </View>
                  <Text className="text-parchment/50 text-xs ml-2">
                    x{item.quantity}
                  </Text>
                </View>
              ))}
              {items.length > 5 && (
                <TouchableOpacity
                  onPress={() =>
                    router.push(`/(app)/campaigns/${id}/characters/${charId}/items`)
                  }
                >
                  <Text className="text-gold text-xs text-center mt-1">
                    +{items.length - 5} more items
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>

        {/* Notes */}
        {character.notes ? (
          <View className="bg-white/5 rounded-xl p-4 border border-parchment/10">
            <Text className="text-parchment/50 text-xs font-semibold uppercase tracking-wider mb-2">
              Notes
            </Text>
            <Text className="text-parchment/80 text-sm leading-relaxed">
              {character.notes}
            </Text>
          </View>
        ) : (
          <View className="bg-white/5 rounded-xl p-4 border border-parchment/10">
            <Text className="text-parchment/50 text-xs font-semibold uppercase tracking-wider mb-2">
              Notes
            </Text>
            <Text className="text-parchment/30 text-sm italic">
              No notes yet. Tap edit to add notes.
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  )
}
