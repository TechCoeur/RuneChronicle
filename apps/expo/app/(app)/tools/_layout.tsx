import { Stack } from 'expo-router'

export default function ToolsLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#1a0a2e' },
        headerTintColor: '#c9a84c',
        headerTitleStyle: { color: '#f5e6c8', fontWeight: '600' },
        contentStyle: { backgroundColor: '#0f0520' },
        headerShown: true,
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Tools' }} />
      <Stack.Screen name="dice" options={{ title: 'Dice Roller' }} />
      <Stack.Screen name="reference/index" options={{ title: 'SRD Reference' }} />
      <Stack.Screen name="reference/spells/[slug]" options={{ title: 'Spell' }} />
      <Stack.Screen name="reference/monsters/[slug]" options={{ title: 'Monster' }} />
      <Stack.Screen name="reference/items/[slug]" options={{ title: 'Magic Item' }} />
    </Stack>
  )
}
