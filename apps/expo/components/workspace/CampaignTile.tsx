import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import type { CampaignWithDM } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { BrandMark } from '../BrandMark'
import { StatusPill } from './WorkspaceUI'
export function CampaignTile({
  campaign,
  onPress,
}: {
  campaign: CampaignWithDM
  onPress: () => void
}) {
  const { theme } = useTheme()
  const c = theme.colors
  const dm =
    campaign.dungeon_master?.display_name ??
    campaign.dungeon_master?.username ??
    'Adventurer'
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityLabel={`Open campaign ${campaign.name}`}
      onPress={onPress}
      activeOpacity={0.85}
      style={[
        s.card,
        { backgroundColor: c.surface, borderColor: c.border + '88' },
      ]}
    >
      <View style={[s.cover, { backgroundColor: c.panelAlt }]}>
        {campaign.image_url ? (
          <Image
            source={{ uri: campaign.image_url }}
            style={StyleSheet.absoluteFillObject}
            resizeMode="cover"
          />
        ) : (
          <View style={{ opacity: 0.32 }}>
            <BrandMark size={88} color={c.goldMid} facetColor={c.accent} />
          </View>
        )}
        <View
          style={[s.badge, { backgroundColor: c.surface, borderRadius: 6 }]}
        >
          <StatusPill status={campaign.status} />
        </View>
      </View>
      <View style={s.body}>
        <Text
          style={{
            color: c.text,
            fontFamily: theme.fonts.title.family,
            fontSize: 18,
            lineHeight: 26,
            fontWeight: '600',
          }}
          numberOfLines={2}
        >
          {campaign.name}
        </Text>
        <Text
          style={{ color: c.textMuted, fontSize: 13, lineHeight: 21 }}
          numberOfLines={2}
        >
          {campaign.description || 'A new world, waiting for your story.'}
        </Text>
        <View style={[s.meta, { borderTopColor: c.border + '66' }]}>
          <View style={[s.initials, { backgroundColor: c.primary + '22' }]}>
            <Text style={{ color: c.accent, fontSize: 10, fontWeight: '600' }}>
              {dm.slice(0, 2).toUpperCase()}
            </Text>
          </View>
          <Text
            numberOfLines={1}
            style={{ flex: 1, color: c.textMuted, fontSize: 12 }}
          >
            DM · {dm}
          </Text>
          <Ionicons name="arrow-forward" size={16} color={c.accent} />
        </View>
      </View>
    </TouchableOpacity>
  )
}
const s = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 14,
    overflow: 'hidden',
    height: '100%',
  },
  cover: {
    height: 124,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  badge: { position: 'absolute', top: 12, left: 12 },
  body: { padding: 18, gap: 10 },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: 1,
    paddingTop: 14,
    marginTop: 5,
  },
  initials: {
    width: 25,
    height: 25,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
