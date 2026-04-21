import { View, Text, TouchableOpacity, Alert, ScrollView, Image } from 'react-native'
import { signOut, useAuth } from '@runechronicle/api'
import { ThemeSwitcher } from '@/components/ThemeSwitcher'
import { AppDivider } from '@/components/AppDivider'

export default function ProfileScreen() {
  const { session, profile } = useAuth()

  async function handleSignOut() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          try {
            await signOut()
          } catch (err) {
            Alert.alert('Error', (err as Error).message)
          }
        },
      },
    ])
  }

  const displayName = profile?.display_name ?? profile?.username ?? session?.user?.email ?? 'Adventurer'
  const email = session?.user?.email ?? ''
  const initials = displayName.slice(0, 2).toUpperCase()

  return (
    <View className="flex-1 bg-[#0f0520]">
      {/* Header */}
      <View className="bg-ink pt-14 pb-6 px-5">
        <Text className="text-parchment text-2xl font-bold">Profile</Text>
      </View>

      <ScrollView contentContainerClassName="p-5 gap-5">
        {/* Avatar + name */}
        <View className="items-center py-6">
          {profile?.avatar_url ? (
            <Image
              source={{ uri: profile.avatar_url }}
              className="w-24 h-24 rounded-full border-2 border-gold"
            />
          ) : (
            <View className="w-24 h-24 rounded-full bg-arcane border-2 border-gold items-center justify-center">
              <Text className="text-parchment text-3xl font-bold">{initials}</Text>
            </View>
          )}
          <Text className="text-parchment text-xl font-bold mt-4">{displayName}</Text>
          <Text className="text-parchment/50 text-sm mt-1">{email}</Text>
        </View>

        {/* Info */}
        {profile?.username && (
          <View className="bg-white/5 rounded-xl p-4 border border-parchment/10">
            <Text className="text-parchment/50 text-xs font-medium uppercase tracking-wider mb-1">
              Username
            </Text>
            <Text className="text-parchment text-base">@{profile.username}</Text>
          </View>
        )}

        {/* Theme */}
        <View>
          <Text className="text-parchment/50 text-xs font-medium uppercase tracking-wider mb-3">Appearance</Text>
          <ThemeSwitcher />
        </View>

        <AppDivider />

        {/* Sign out */}
        <TouchableOpacity
          className="rounded-xl py-4 items-center border border-red-500/50 bg-red-500/10"
          onPress={handleSignOut}
        >
          <Text className="text-red-400 font-semibold">Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  )
}
