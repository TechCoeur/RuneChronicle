import Svg, { Path } from 'react-native-svg'
import { BRAND } from '@/constants/brand'

/** Original D20 facets and R rune; shares paths with exported app assets. */
export function BrandMark({ size = 64, color = BRAND.palette.antiqueGold, facetColor = color, fill = 'none', rune = true }: {
  size?: number; color?: string; facetColor?: string; fill?: string; rune?: boolean
}) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" accessible={false}>
      {size >= 64 && <Path d={BRAND.mark.orbit} fill="none" stroke={color} strokeWidth={0.8} opacity={0.5} />}
      <Path d={BRAND.mark.outline} fill={fill} stroke={color} strokeWidth={2.5} strokeLinejoin="round" />
      <Path d={BRAND.mark.facets} fill="none" stroke={facetColor} strokeWidth={1.3} strokeLinejoin="round" />
      {rune && <Path d={BRAND.mark.rune} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="square" strokeLinejoin="miter" />}
    </Svg>
  )
}
