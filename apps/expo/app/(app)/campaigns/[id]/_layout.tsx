import { Stack } from 'expo-router'

export default function CampaignDetailLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#1a0a2e' },
        headerTintColor: '#c9a84c',
        headerTitleStyle: { fontWeight: 'bold', color: '#f5e6c8' },
        contentStyle: { backgroundColor: '#0f0520' },
      }}
    />
  )
}
