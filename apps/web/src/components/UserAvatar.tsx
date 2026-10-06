import Image from 'next/image'

interface Props {
  username: string | null
  displayName: string | null
  avatarUrl: string | null
  size?: number
}

export function UserAvatar({ username, displayName, avatarUrl, size = 32 }: Props) {
  const initials = (displayName ?? username ?? '?').slice(0, 2).toUpperCase()

  if (avatarUrl) {
    return (
      <Image
        src={avatarUrl}
        alt={displayName ?? username ?? 'User'}
        width={size}
        height={size}
        className="rounded-full object-cover border border-rune-border flex-shrink-0"
        style={{ width: size, height: size }}
      />
    )
  }

  return (
    <div
      className="rounded-full flex items-center justify-center bg-gold/20 border border-gold/30 text-gold font-display flex-shrink-0 text-xs font-bold"
      style={{ width: size, height: size }}
    >
      {initials}
    </div>
  )
}
