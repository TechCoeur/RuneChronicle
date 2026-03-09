import { View, Text, TouchableOpacity } from 'react-native'

interface Props {
  current: number
  max: number
  onHpChange: (newHp: number) => void
  size?: 'sm' | 'md'
}

function getBarColor(pct: number): string {
  if (pct > 0.5) return '#10B981'
  if (pct > 0.25) return '#F59E0B'
  return '#EF4444'
}

export function HPTracker({ current, max, onHpChange, size = 'md' }: Props) {
  const safeMax = max > 0 ? max : 1
  const pct = Math.max(0, Math.min(1, current / safeMax))
  const barColor = getBarColor(pct)

  const isSmall = size === 'sm'

  function decrement() {
    onHpChange(Math.max(0, current - 1))
  }

  function increment() {
    onHpChange(Math.min(max, current + 1))
  }

  return (
    <View className={`${isSmall ? 'gap-0.5' : 'gap-1'}`}>
      <View className="flex-row items-center gap-2">
        <TouchableOpacity
          onPress={decrement}
          className={`items-center justify-center rounded ${
            isSmall ? 'w-5 h-5' : 'w-7 h-7'
          }`}
          style={{ backgroundColor: 'rgba(245,230,200,0.08)', borderWidth: 1, borderColor: 'rgba(245,230,200,0.15)' }}
          hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
        >
          <Text className={`text-parchment/80 font-bold leading-none ${isSmall ? 'text-xs' : 'text-base'}`}>
            −
          </Text>
        </TouchableOpacity>

        <Text className={`text-parchment font-semibold ${isSmall ? 'text-xs' : 'text-sm'}`}>
          <Text style={{ color: barColor }}>{current}</Text>
          <Text className="text-parchment/40"> / {max} HP</Text>
        </Text>

        <TouchableOpacity
          onPress={increment}
          className={`items-center justify-center rounded ${
            isSmall ? 'w-5 h-5' : 'w-7 h-7'
          }`}
          style={{ backgroundColor: 'rgba(245,230,200,0.08)', borderWidth: 1, borderColor: 'rgba(245,230,200,0.15)' }}
          hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
        >
          <Text className={`text-parchment/80 font-bold leading-none ${isSmall ? 'text-xs' : 'text-base'}`}>
            +
          </Text>
        </TouchableOpacity>
      </View>

      <View
        className={`w-full rounded-full overflow-hidden ${isSmall ? 'h-1' : 'h-1.5'}`}
        style={{ backgroundColor: 'rgba(245,230,200,0.1)' }}
      >
        <View
          className="h-full rounded-full"
          style={{ width: `${pct * 100}%`, backgroundColor: barColor }}
        />
      </View>
    </View>
  )
}
