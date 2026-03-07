import { TouchableOpacity, Text, ActivityIndicator, View } from 'react-native'
import type { AuthProvider } from '@runechronicle/types'

const PROVIDER_STYLES: Record<
  AuthProvider,
  { bg: string; text: string; icon: string }
> = {
  google: { bg: 'bg-white', text: 'text-gray-800', icon: 'G' },
  facebook: { bg: 'bg-[#1877F2]', text: 'text-white', icon: 'f' },
  magic_link: { bg: 'bg-arcane', text: 'text-white', icon: '✦' },
}

interface Props {
  provider: AuthProvider
  label: string
  onPress: () => void
  loading?: boolean
  disabled?: boolean
}

export function AuthButton({ provider, label, onPress, loading, disabled }: Props) {
  const style = PROVIDER_STYLES[provider]
  return (
    <TouchableOpacity
      className={`rounded-lg py-4 px-5 flex-row items-center justify-center gap-3 ${style.bg} ${
        disabled ? 'opacity-50' : ''
      }`}
      onPress={onPress}
      disabled={disabled || loading}
    >
      {loading ? (
        <ActivityIndicator color={provider === 'google' ? '#1a0a2e' : '#fff'} />
      ) : (
        <>
          <Text className={`font-bold text-lg w-6 text-center ${style.text}`}>
            {style.icon}
          </Text>
          <Text className={`font-semibold text-base ${style.text}`}>{label}</Text>
        </>
      )}
    </TouchableOpacity>
  )
}
