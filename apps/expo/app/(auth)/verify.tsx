import { useState } from 'react'
import { View, Text, TextInput, Alert, TouchableOpacity } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { AppLogo } from '@/components/AppLogo'
import { AppButton } from '@/components/AppButton'
import { useTheme } from '@/hooks/useTheme'
import { verifyOtp, signInWithMagicLink } from '@runechronicle/api'

export default function VerifyScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const { email } = useLocalSearchParams<{ email: string }>()
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [resent, setResent] = useState(false)

  async function handleVerify() {
    if (otp.length < 6) {
      Alert.alert('Enter the 6-digit code from your email.')
      return
    }
    setLoading(true)
    try {
      await verifyOtp(email, otp)
      // Auth state change will redirect automatically via root layout
    } catch (err) {
      Alert.alert('Invalid code', 'Please check the code and try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleResend() {
    try {
      await signInWithMagicLink(email)
      setResent(true)
      setTimeout(() => setResent(false), 30_000)
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: c.bg, justifyContent: 'center', padding: 24 }}>
      <View style={{ width: '100%', maxWidth: 440, alignSelf: 'center', gap: 20 }}>
        <AppLogo size={80} />
        <Text accessibilityRole="header" style={{ color: c.text, fontFamily: theme.fonts.heading.family, fontSize: 26, textAlign: 'center' }}>Check your email</Text>
        <Text style={{ color: c.textMuted, textAlign: 'center', lineHeight: 24 }}>We sent a magic link and 6-digit code to{'\n'}{email}</Text>
        <TextInput accessibilityLabel="6-digit verification code"
          style={{ backgroundColor: c.surface, color: c.text, textAlign: 'center', fontSize: 28, letterSpacing: 8, borderRadius: 10, padding: 16, borderWidth: 1, borderColor: c.border }}
          placeholder="000000" placeholderTextColor={c.textFaint} value={otp}
          onChangeText={(t) => setOtp(t.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" maxLength={6} />
        <AppButton label="Verify Code" onPress={handleVerify} loading={loading} disabled={loading} fullWidth size="lg" />
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
          <Text style={{ color: c.textMuted }}>Didn't receive it?</Text>
          <TouchableOpacity accessibilityRole="button" onPress={handleResend} disabled={resent}>
            <Text style={{ color: resent ? c.textMuted : c.accent }}>{resent ? 'Sent!' : 'Resend'}</Text>
          </TouchableOpacity>
        </View>
        <AppButton label="← Back to sign in" variant="ghost" onPress={() => router.back()} />
      </View>
    </View>
  )
}
