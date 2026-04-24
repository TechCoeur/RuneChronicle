import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { useInviteUser } from '@runechronicle/api'
import { MEMBER_ROLE_LABELS } from '@runechronicle/types'
import type { MemberRole } from '@runechronicle/types'

const ROLES: MemberRole[] = ['player', 'dungeon_master', 'observer']

interface Props {
  campaignId: string
  onClose: () => void
}

export function InviteModal({ campaignId, onClose }: Props) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<MemberRole>('player')
  const [createdLink, setCreatedLink] = useState<string | null>(null)
  const [copyMessage, setCopyMessage] = useState<string>('')
  const inviteUser = useInviteUser()

  function buildInviteLink(token: string) {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      return `${window.location.origin}/invite/${token}`
    }
    return `https://runechronicle.app/invite/${token}`
  }

  async function copyLink(link: string) {
    if (Platform.OS !== 'web') return false
    const webClipboard = globalThis as typeof globalThis & {
      navigator?: { clipboard?: { writeText?: (text: string) => Promise<void> } }
      window?: { prompt?: (message?: string, defaultValue?: string) => string | null }
    }
    try {
      if (webClipboard.navigator?.clipboard?.writeText) {
        await webClipboard.navigator.clipboard.writeText(link)
        return true
      }
    } catch {
      // no-op: fallback below
    }
    webClipboard.window?.prompt?.('Copy this invite URL', link)
    return false
  }

  async function handleCreateInvite() {
    try {
      setCopyMessage('')
      const invitation = await inviteUser.mutateAsync({
        campaign_id: campaignId,
        role,
        email: email.trim() || undefined,
      })
      const inviteLink = buildInviteLink(invitation.token)
      setCreatedLink(inviteLink)
      const copied = await copyLink(inviteLink)
      setCopyMessage(
        copied
          ? 'Invite URL copied to clipboard.'
          : 'Invite created. Copy and share the URL below.'
      )
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  async function handleCopyCreatedLink() {
    if (!createdLink) return
    const copied = await copyLink(createdLink)
    setCopyMessage(copied ? 'Invite URL copied to clipboard.' : 'Use the URL field below to copy manually.')
  }

  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity
        className="flex-1 bg-black/70"
        activeOpacity={1}
        onPress={onClose}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View className="bg-[#1a0a2e] rounded-t-2xl px-5 pt-5 pb-8 border-t border-parchment/20">
          {/* Handle */}
          <View className="w-10 h-1 rounded-full bg-parchment/20 self-center mb-5" />

          <Text className="text-parchment text-xl font-bold mb-1">Invite to Campaign</Text>
          <Text className="text-parchment/50 text-sm mb-6">
            Create a private invite link. Optional email locks the invite to that address.
          </Text>
          <Text className="text-parchment/40 text-xs mb-4">
            Email auto-send is not configured yet. Share the invite URL with your player.
          </Text>

          {/* Email */}
          <View className="mb-4">
            <Text className="text-parchment/70 text-sm mb-2 font-medium">Email Address (Optional)</Text>
            <TextInput
              className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
              placeholder="adventurer@example.com"
              placeholderTextColor="rgba(245, 230, 200, 0.3)"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* Role */}
          <View className="mb-6">
            <Text className="text-parchment/70 text-sm mb-2 font-medium">Role</Text>
            <View className="flex-row gap-2">
              {ROLES.map((r) => (
                <TouchableOpacity
                  key={r}
                  className={`flex-1 rounded-lg py-2.5 items-center border ${
                    role === r
                      ? 'bg-gold/20 border-gold'
                      : 'bg-white/5 border-parchment/20'
                  }`}
                  onPress={() => setRole(r)}
                >
                  <Text
                    className={`text-xs font-medium ${
                      role === r ? 'text-gold' : 'text-parchment/60'
                    }`}
                  >
                    {MEMBER_ROLE_LABELS[r]}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity
            className={`rounded-lg py-4 items-center ${
              inviteUser.isPending ? 'bg-gold/40' : 'bg-gold'
            }`}
            onPress={handleCreateInvite}
            disabled={inviteUser.isPending}
          >
            <Text className="text-ink font-bold text-base">
              {inviteUser.isPending ? 'Creating…' : 'Create Invite Link'}
            </Text>
          </TouchableOpacity>

          {createdLink ? (
            <View className="mt-4 rounded-lg border border-parchment/20 bg-white/5 p-3">
              <Text className="text-parchment/70 text-xs mb-2 font-medium">Invite URL</Text>
              <Text selectable className="text-parchment text-xs leading-5 mb-3">
                {createdLink}
              </Text>
              {copyMessage ? (
                <Text className="text-gold text-xs mb-3">{copyMessage}</Text>
              ) : null}
              <View className="flex-row gap-2">
                <TouchableOpacity
                  className="flex-1 rounded-md py-2.5 items-center bg-gold/20 border border-gold/40"
                  onPress={handleCopyCreatedLink}
                >
                  <Text className="text-gold text-xs font-semibold">Copy URL</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  className="flex-1 rounded-md py-2.5 items-center bg-white/5 border border-parchment/20"
                  onPress={onClose}
                >
                  <Text className="text-parchment text-xs font-semibold">Done</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  )
}
