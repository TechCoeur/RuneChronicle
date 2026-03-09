import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useSpell } from '@runechronicle/api'

// ─── Info grid cell ────────────────────────────────────────────────────────────

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <View
      className="flex-1 rounded-xl p-3 gap-0.5"
      style={{
        backgroundColor: 'rgba(245,230,200,0.04)',
        borderWidth: 1,
        borderColor: 'rgba(245,230,200,0.1)',
      }}
    >
      <Text className="text-parchment/40 text-xs uppercase tracking-wider">{label}</Text>
      <Text className="text-parchment text-sm font-medium">{value || '—'}</Text>
    </View>
  )
}

// ─── Badge ─────────────────────────────────────────────────────────────────────

function Badge({ label, color }: { label: string; color: string }) {
  return (
    <View
      className="rounded-full px-3 py-1 self-start"
      style={{ backgroundColor: `${color}20`, borderWidth: 1, borderColor: `${color}50` }}
    >
      <Text className="text-xs font-semibold capitalize" style={{ color }}>
        {label}
      </Text>
    </View>
  )
}

// ─── Main screen ───────────────────────────────────────────────────────────────

export default function SpellDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const { data: spell, isLoading } = useSpell(slug)

  if (isLoading) {
    return (
      <View className="flex-1 bg-[#0f0520] items-center justify-center">
        <ActivityIndicator color="#c9a84c" />
      </View>
    )
  }

  if (!spell) {
    return (
      <View className="flex-1 bg-[#0f0520] items-center justify-center px-8 gap-3">
        <Text className="text-parchment/60 text-center">Spell not found.</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>
      </View>
    )
  }

  const levelLabel =
    spell.level === '0' ? 'Cantrip' : `${spell.level}${ordinal(spell.level)} Level`

  return (
    <ScrollView className="flex-1 bg-[#0f0520]" contentContainerClassName="pb-12">
      {/* Header */}
      <View className="px-5 pt-5 pb-5">
        <TouchableOpacity className="mb-5" onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>

        {/* Name */}
        <Text className="text-parchment text-3xl font-bold mb-3">{spell.name}</Text>

        {/* Level + School chips */}
        <View className="flex-row gap-2 flex-wrap mb-4">
          <Badge label={levelLabel} color="#c9a84c" />
          <Badge label={spell.school} color="#8B5CF6" />
          {spell.concentration === 'yes' && (
            <Badge label="Concentration" color="#3B82F6" />
          )}
          {spell.ritual === 'yes' && (
            <Badge label="Ritual" color="#10B981" />
          )}
        </View>

        {/* Info grid 2x2 */}
        <View className="gap-2 mb-5">
          <View className="flex-row gap-2">
            <InfoCell label="Casting Time" value={spell.casting_time} />
            <InfoCell label="Range" value={spell.range} />
          </View>
          <View className="flex-row gap-2">
            <InfoCell label="Duration" value={spell.duration} />
            <InfoCell label="Components" value={spell.components} />
          </View>
        </View>

        {/* Divider */}
        <View className="h-px w-full bg-parchment/10 mb-5" />

        {/* Description */}
        <Text className="text-parchment/80 text-sm leading-relaxed mb-5">
          {spell.desc}
        </Text>

        {/* Higher level */}
        {!!spell.higher_level && (
          <View
            className="rounded-xl p-4 mb-5"
            style={{
              backgroundColor: 'rgba(201,168,76,0.06)',
              borderWidth: 1,
              borderColor: 'rgba(201,168,76,0.25)',
            }}
          >
            <Text className="text-gold text-xs uppercase tracking-widest font-semibold mb-2">
              At Higher Levels
            </Text>
            <Text className="text-parchment/80 text-sm leading-relaxed">
              {spell.higher_level}
            </Text>
          </View>
        )}

        {/* Source */}
        {!!spell.document__title && (
          <Text className="text-parchment/30 text-xs">Source: {spell.document__title}</Text>
        )}
      </View>
    </ScrollView>
  )
}

function ordinal(n: string): string {
  const num = parseInt(n, 10)
  if (num === 1) return 'st'
  if (num === 2) return 'nd'
  if (num === 3) return 'rd'
  return 'th'
}
