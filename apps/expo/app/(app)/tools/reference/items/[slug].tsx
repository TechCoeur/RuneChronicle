import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useMagicItem } from '@runechronicle/api'

// ─── Rarity colors ────────────────────────────────────────────────────────────

const RARITY_COLORS: Record<string, string> = {
  common: '#9CA3AF',
  uncommon: '#10B981',
  rare: '#3B82F6',
  'very rare': '#8B5CF6',
  legendary: '#F59E0B',
  artifact: '#EF4444',
}

function getRarityColor(rarity: string): string {
  return RARITY_COLORS[rarity?.toLowerCase()] ?? '#9CA3AF'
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

export default function MagicItemDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>()
  const { data: item, isLoading } = useMagicItem(slug)

  if (isLoading) {
    return (
      <View className="flex-1 bg-[#0f0520] items-center justify-center">
        <ActivityIndicator color="#c9a84c" />
      </View>
    )
  }

  if (!item) {
    return (
      <View className="flex-1 bg-[#0f0520] items-center justify-center px-8 gap-3">
        <Text className="text-parchment/60 text-center">Item not found.</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>
      </View>
    )
  }

  const rarityColor = getRarityColor(item.rarity)
  const requiresAttunement =
    typeof item.requires_attunement === 'string'
      ? item.requires_attunement.toLowerCase() !== 'no' &&
        item.requires_attunement.toLowerCase() !== 'false' &&
        item.requires_attunement !== ''
      : !!item.requires_attunement

  return (
    <ScrollView className="flex-1 bg-[#0f0520]" contentContainerClassName="pb-12">
      <View className="px-5 pt-5">
        {/* Back */}
        <TouchableOpacity className="mb-5" onPress={() => router.back()}>
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>

        {/* Icon + name area */}
        <View className="flex-row items-start gap-4 mb-4">
          <View
            className="w-14 h-14 rounded-xl items-center justify-center"
            style={{
              backgroundColor: `${rarityColor}15`,
              borderWidth: 1,
              borderColor: `${rarityColor}40`,
            }}
          >
            <Ionicons name="diamond" size={28} color={rarityColor} />
          </View>
          <View className="flex-1 gap-1">
            <Text className="text-parchment text-2xl font-bold leading-tight">{item.name}</Text>
            <Text className="text-parchment/50 text-sm capitalize">{item.type}</Text>
          </View>
        </View>

        {/* Badges */}
        <View className="flex-row gap-2 flex-wrap mb-5">
          {item.rarity && (
            <Badge label={item.rarity} color={rarityColor} />
          )}
          {requiresAttunement && (
            <Badge label="Requires Attunement" color="#F59E0B" />
          )}
        </View>

        {/* Divider */}
        <View className="h-px bg-parchment/10 mb-5" />

        {/* Description */}
        <Text className="text-parchment/80 text-sm leading-relaxed mb-6">
          {item.desc}
        </Text>

        {/* Meta card */}
        <View
          className="rounded-xl p-4 mb-5 gap-2"
          style={{
            backgroundColor: 'rgba(245,230,200,0.04)',
            borderWidth: 1,
            borderColor: 'rgba(245,230,200,0.1)',
          }}
        >
          {item.type && (
            <View className="flex-row">
              <Text className="text-parchment/40 text-sm w-36">Type</Text>
              <Text className="text-parchment text-sm capitalize flex-1">{item.type}</Text>
            </View>
          )}
          <View className="flex-row">
            <Text className="text-parchment/40 text-sm w-36">Attunement</Text>
            <Text className="text-parchment text-sm flex-1">
              {requiresAttunement
                ? typeof item.requires_attunement === 'string' &&
                  item.requires_attunement.length > 3
                  ? item.requires_attunement
                  : 'Required'
                : 'Not required'}
            </Text>
          </View>
        </View>

        {/* Source */}
        {!!item.document__title && (
          <Text className="text-parchment/30 text-xs">Source: {item.document__title}</Text>
        )}
      </View>
    </ScrollView>
  )
}
