import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { useMonster } from '@runechronicle/api'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function modifier(score: number): string {
  const mod = Math.floor((score - 10) / 2)
  return mod >= 0 ? `+${mod}` : `${mod}`
}

function speedString(speed: Record<string, number> | undefined): string {
  if (!speed) return '—'
  return Object.entries(speed)
    .map(([type, val]) => (type === 'walk' ? `${val} ft.` : `${type} ${val} ft.`))
    .join(', ')
}

// ─── Stat box ─────────────────────────────────────────────────────────────────

function StatBox({ label, score }: { label: string; score: number }) {
  return (
    <View
      className="flex-1 items-center py-3 rounded-xl gap-0.5"
      style={{
        backgroundColor: 'rgba(245,230,200,0.04)',
        borderWidth: 1,
        borderColor: 'rgba(245,230,200,0.1)',
      }}
    >
      <Text className="text-parchment/40 text-xs font-bold uppercase">{label}</Text>
      <Text className="text-parchment font-bold text-lg leading-tight">{score}</Text>
      <Text className="text-gold text-xs font-semibold">{modifier(score)}</Text>
    </View>
  )
}

// ─── Info row ─────────────────────────────────────────────────────────────────

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row py-2" style={{ borderBottomWidth: 1, borderColor: 'rgba(245,230,200,0.07)' }}>
      <Text className="text-parchment/50 text-sm w-32">{label}</Text>
      <Text className="text-parchment text-sm flex-1">{value}</Text>
    </View>
  )
}

// ─── Main screen ───────────────────────────────────────────────────────────────

export default function MonsterDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const { data: monster, isLoading } = useMonster(slug)

  if (isLoading) {
    return (
      <View className="flex-1 bg-[#0f0520] items-center justify-center">
        <ActivityIndicator color="#c9a84c" />
      </View>
    )
  }

  if (!monster) {
    return (
      <View className="flex-1 bg-[#0f0520] items-center justify-center px-8 gap-3">
        <Text className="text-parchment/60 text-center">Monster not found.</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>
      </View>
    )
  }

  const typeLabel = [monster.size, monster.type, monster.subtype ? `(${monster.subtype})` : '']
    .filter(Boolean)
    .join(' ')

  return (
    <ScrollView className="flex-1 bg-[#0f0520]" contentContainerClassName="pb-12">
      <View className="px-5 pt-5">
        {/* Back */}
        <TouchableOpacity className="mb-5" onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>

        {/* Name */}
        <Text className="text-parchment text-3xl font-bold mb-1">{monster.name}</Text>
        <Text className="text-parchment/50 text-sm capitalize mb-1">{typeLabel}</Text>
        <Text className="text-parchment/40 text-sm italic mb-5 capitalize">{monster.alignment}</Text>

        {/* CR badge */}
        <View className="flex-row mb-5">
          <View
            className="rounded-full px-3 py-1 flex-row items-center gap-1.5"
            style={{
              backgroundColor: 'rgba(201,168,76,0.15)',
              borderWidth: 1,
              borderColor: 'rgba(201,168,76,0.4)',
            }}
          >
            <Text className="text-gold text-xs font-bold uppercase tracking-wider">CR</Text>
            <Text className="text-gold font-bold">{monster.challenge_rating}</Text>
          </View>
        </View>

        {/* Core stats */}
        <View
          className="rounded-xl p-4 mb-5 gap-2"
          style={{
            backgroundColor: 'rgba(245,230,200,0.04)',
            borderWidth: 1,
            borderColor: 'rgba(245,230,200,0.1)',
          }}
        >
          <InfoRow label="Armor Class" value={`${monster.armor_class}${monster.armor_desc ? ` (${monster.armor_desc})` : ''}`} />
          <InfoRow label="Hit Points" value={`${monster.hit_points} (${monster.hit_dice})`} />
          <InfoRow label="Speed" value={speedString(monster.speed)} />
        </View>

        {/* Ability scores */}
        <Text className="text-parchment/40 text-xs uppercase tracking-widest font-semibold mb-3">
          Ability Scores
        </Text>
        <View className="flex-row gap-1.5 mb-5">
          <StatBox label="STR" score={monster.strength} />
          <StatBox label="DEX" score={monster.dexterity} />
          <StatBox label="CON" score={monster.constitution} />
          <StatBox label="INT" score={monster.intelligence} />
          <StatBox label="WIS" score={monster.wisdom} />
          <StatBox label="CHA" score={monster.charisma} />
        </View>

        {/* Divider */}
        <View className="h-px bg-parchment/10 mb-5" />

        {/* Actions */}
        {monster.actions && monster.actions.length > 0 && (
          <View className="mb-5">
            <Text className="text-gold text-xs uppercase tracking-widest font-semibold mb-3">
              Actions
            </Text>
            <View className="gap-3">
              {monster.actions.map((action: { name: string; desc: string }, idx: number) => (
                <View
                  key={idx}
                  className="rounded-xl p-4"
                  style={{
                    backgroundColor: 'rgba(245,230,200,0.04)',
                    borderWidth: 1,
                    borderColor: 'rgba(245,230,200,0.1)',
                  }}
                >
                  <Text className="text-parchment font-bold text-sm mb-1.5">{action.name}</Text>
                  <Text className="text-parchment/70 text-sm leading-relaxed">{action.desc}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Add to Combat hint */}
        <TouchableOpacity
          className="rounded-xl py-3.5 items-center mb-4 flex-row justify-center gap-2"
          style={{
            backgroundColor: 'rgba(201,168,76,0.12)',
            borderWidth: 1,
            borderColor: 'rgba(201,168,76,0.35)',
          }}
          onPress={() => {
            // Navigate back to combat — the user can use the custom combatant tab
            // and pre-fill HP with monster.hit_points, AC with monster.armor_class
            router.back()
          }}
        >
          <Text className="text-gold font-semibold">Add to Combat</Text>
        </TouchableOpacity>

        {/* Source */}
        {!!monster.document__title && (
          <Text className="text-parchment/30 text-xs text-center">
            Source: {monster.document__title}
          </Text>
        )}
      </View>
    </ScrollView>
  )
}
