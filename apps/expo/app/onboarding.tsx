import { useState } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, TextInput, Alert } from 'react-native'
import { router } from 'expo-router'
import { AppLogo } from '@/components/AppLogo'
import { useTheme } from '@/hooks/useTheme'
import { useJoinPublicCampaign } from '@runechronicle/api'

export default function OnboardingScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const join = useJoinPublicCampaign()
  const [campaignId, setCampaignId] = useState('')
  const [showJoin, setShowJoin] = useState(false)

  function finish() {
    if (typeof window !== 'undefined') window.localStorage.setItem('runechronicle:onboarding-seen', '1')
    router.replace('/(app)/campaigns')
  }

  async function handleJoin() {
    if (!campaignId.trim()) return
    try {
      await join.mutateAsync({ campaignId: campaignId.trim() })
      finish()
    } catch (error) {
      Alert.alert('Unable to join campaign', (error as Error).message)
    }
  }

  return (
    <View style={[styles.fill, { backgroundColor: c.bg }]}>
      <View style={[styles.card, { backgroundColor: c.surface, borderColor: c.border }]}>
        <AppLogo size={72} />
        <Text style={[styles.kicker, { color: c.accent, fontFamily: theme.fonts.caption.family }]}>WELCOME TO RUNECHRONICLE</Text>
        <Text style={[styles.title, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Your next adventure starts here.</Text>
        <Text style={[styles.body, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Create a campaign for your table, or join one with an invite or campaign code.</Text>
        <TouchableOpacity style={[styles.primary, { backgroundColor: c.primary }]} onPress={() => { finish(); router.push('/(app)/campaigns/new') }}>
          <Text style={styles.primaryText}>Create Campaign</Text>
        </TouchableOpacity>
        {!showJoin ? (
          <TouchableOpacity style={[styles.secondary, { borderColor: c.border }]} onPress={() => setShowJoin(true)}>
            <Text style={[styles.secondaryText, { color: c.text }]}>Join Campaign</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.joinBlock}>
            <TextInput value={campaignId} onChangeText={setCampaignId} placeholder="Campaign ID" placeholderTextColor={c.textFaint} style={[styles.input, { color: c.text, borderColor: c.border }]} autoCapitalize="none" />
            <TouchableOpacity style={[styles.secondary, { borderColor: c.border }]} onPress={handleJoin} disabled={join.isPending}>
              <Text style={[styles.secondaryText, { color: c.text }]}>{join.isPending ? 'Joining…' : 'Join Campaign'}</Text>
            </TouchableOpacity>
          </View>
        )}
        <TouchableOpacity onPress={finish}><Text style={[styles.skip, { color: c.textFaint }]}>Skip for now</Text></TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 560, padding: 32, borderWidth: 1, borderRadius: 18, gap: 16 },
  kicker: { letterSpacing: 1.5, fontSize: 12 },
  title: { fontSize: 30, lineHeight: 38 },
  body: { fontSize: 16, lineHeight: 24 },
  primary: { padding: 14, borderRadius: 10, alignItems: 'center' },
  primaryText: { color: '#fff', fontWeight: '700' },
  secondary: { padding: 14, borderWidth: 1, borderRadius: 10, alignItems: 'center' },
  secondaryText: { fontWeight: '700' },
  joinBlock: { gap: 10 },
  input: { borderWidth: 1, borderRadius: 10, padding: 14 },
  skip: { textAlign: 'center', padding: 8 },
})
