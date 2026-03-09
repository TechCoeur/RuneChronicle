import { View, Text, TouchableOpacity, ScrollView } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'

interface ToolCard {
  title: string
  description: string
  icon: keyof typeof Ionicons.glyphMap
  route: string
  accentColor: string
}

const TOOLS: ToolCard[] = [
  {
    title: 'Dice Roller',
    description: 'Roll d4 through d100, set modifiers, and track your roll history.',
    icon: 'dice',
    route: '/(app)/tools/dice',
    accentColor: '#c9a84c',
  },
  {
    title: 'Reference (SRD)',
    description: 'Search spells, monsters, and magic items from the D&D 5e SRD.',
    icon: 'book',
    route: '/(app)/tools/reference',
    accentColor: '#8B5CF6',
  },
]

export default function ToolsIndexScreen() {
  return (
    <ScrollView className="flex-1 bg-[#0f0520]" contentContainerClassName="p-5">
      <Text className="text-parchment text-2xl font-bold mb-2">Tools</Text>
      <Text className="text-parchment/50 text-sm mb-8">
        Utilities for every adventurer.
      </Text>

      <View className="gap-4">
        {TOOLS.map((tool) => (
          <TouchableOpacity
            key={tool.route}
            className="bg-white/5 rounded-xl border border-parchment/10 overflow-hidden"
            onPress={() => router.push(tool.route as any)}
            activeOpacity={0.75}
          >
            <View className="p-5">
              <View className="flex-row items-center gap-4">
                {/* Icon block */}
                <View
                  className="w-14 h-14 rounded-xl items-center justify-center"
                  style={{
                    backgroundColor: `${tool.accentColor}18`,
                    borderWidth: 1,
                    borderColor: `${tool.accentColor}40`,
                  }}
                >
                  <Ionicons name={tool.icon} size={28} color={tool.accentColor} />
                </View>

                {/* Text */}
                <View className="flex-1 gap-1">
                  <Text
                    className="text-parchment font-bold text-lg"
                    style={{ color: tool.accentColor }}
                  >
                    {tool.title}
                  </Text>
                  <Text className="text-parchment/60 text-sm leading-snug">
                    {tool.description}
                  </Text>
                </View>

                <Ionicons name="chevron-forward" size={20} color="rgba(245,230,200,0.3)" />
              </View>
            </View>

            {/* Bottom accent line */}
            <View
              className="h-0.5 w-full"
              style={{ backgroundColor: `${tool.accentColor}30` }}
            />
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  )
}
