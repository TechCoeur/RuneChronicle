import { View, Text, TouchableOpacity } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useTheme } from '@/hooks/useTheme'
import {
  WorkspacePage,
  PageHeading,
  Surface,
  type IconName,
} from '@/components/workspace/WorkspaceUI'
const TOOLS: {
  title: string
  description: string
  icon: IconName
  route: string
}[] = [
  {
    title: 'Dice Roller',
    description:
      'Roll any die, add modifiers, and keep your roll history close.',
    icon: 'dice-outline',
    route: '/(app)/tools/dice',
  },
  {
    title: 'Combat Tracker',
    description:
      'Run encounters, track initiative, and keep the action moving.',
    icon: 'shield-outline',
    route: '/(app)/combat',
  },
  {
    title: 'Reference (SRD)',
    description: 'Find spells, monsters, and magic items from the D&D 5e SRD.',
    icon: 'book-outline',
    route: '/(app)/tools/reference',
  },
]
export default function ToolsIndexScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  return (
    <WorkspacePage>
      <PageHeading
        eyebrow="At the table"
        title="Tools of the trade"
        description="Less searching. More adventuring."
      />
      <View style={{ gap: 16, maxWidth: 820 }}>
        {TOOLS.map((tool) => (
          <TouchableOpacity
            key={tool.route}
            accessibilityRole="button"
            accessibilityLabel={tool.title}
            onPress={() => router.push(tool.route as never)}
            activeOpacity={0.8}
          >
            <Surface
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                padding: 24,
              }}
            >
              <View
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  backgroundColor: c.primary + '20',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ionicons name={tool.icon} size={25} color={c.accent} />
              </View>
              <View style={{ flex: 1, gap: 6 }}>
                <Text
                  style={{ color: c.text, fontSize: 17, fontWeight: '600' }}
                >
                  {tool.title}
                </Text>
                <Text
                  style={{ color: c.textMuted, fontSize: 13, lineHeight: 21 }}
                >
                  {tool.description}
                </Text>
              </View>
              <Ionicons name="arrow-forward" size={18} color={c.textFaint} />
            </Surface>
          </TouchableOpacity>
        ))}
      </View>
    </WorkspacePage>
  )
}
