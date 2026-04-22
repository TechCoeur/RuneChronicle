import { useState } from 'react'
import { View, Text, FlatList, TouchableOpacity, RefreshControl, ActivityIndicator, StyleSheet } from 'react-native'
import { router } from 'expo-router'
import { useCampaigns } from '@runechronicle/api'
import type { CampaignStatus, CampaignWithDM } from '@runechronicle/types'
import { CampaignCard } from '@/components/CampaignCard'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

const STATUS_TABS: { label: string; statuses: CampaignStatus[] }[] = [
  { label: 'Active',    statuses: ['active', 'paused'] },
  { label: 'Draft',     statuses: ['draft'] },
  { label: 'Archived',  statuses: ['ended', 'archived'] },
]

export default function CampaignListScreen() {
  const { theme } = useTheme()
  const c = theme.colors, b = theme.borders
  const [activeTab, setActiveTab] = useState(0)
  const { data: campaigns, isLoading, refetch, isRefetching } = useCampaigns()

  const filtered = (campaigns ?? []).filter((c: CampaignWithDM) =>
    STATUS_TABS[activeTab].statuses.includes(c.status)
  )

  return (
    <View style={styles.flex}>

      {/* ── Screen header ── */}
      <View style={[styles.header, { paddingTop: 56 }]}>
        <View>
          <Text style={[styles.screenTitle, { color: c.gem, fontFamily: theme.fonts.heading.family }]}>
            Campaigns
          </Text>
          <Text style={[styles.screenSub, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>
            {(campaigns ?? []).length} adventure{(campaigns ?? []).length !== 1 ? 's' : ''}
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.newBtn, { backgroundColor: c.goldMid, borderRadius: b.full }]}
          onPress={() => router.push('/(app)/campaigns/new')}
          activeOpacity={0.8}
        >
          <Text style={[styles.newBtnText, { color: c.bg }]}>＋</Text>
        </TouchableOpacity>
      </View>

      {/* ── Filter pills ── */}
      <View style={[styles.pillRow, { borderBottomColor: c.border }]}>
        {STATUS_TABS.map((tab, i) => {
          const active = i === activeTab
          return (
            <TouchableOpacity
              key={tab.label}
              style={[
                styles.pill,
                {
                  backgroundColor: active ? c.goldMid + '22' : 'transparent',
                  borderColor: active ? c.goldMid : c.border,
                  borderRadius: b.full,
                },
              ]}
              onPress={() => setActiveTab(i)}
              activeOpacity={0.7}
            >
              <Text style={[
                styles.pillText,
                {
                  color: active ? c.goldMid : c.textMuted,
                  fontFamily: theme.fonts.caption.family,
                },
              ]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          )
        })}
      </View>

      {/* ── List ── */}
      {isLoading ? (
        <View style={styles.loading}>
          <ActivityIndicator color={c.goldMid} size="large" />
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <CampaignCard
              campaign={item}
              onPress={() => router.push(`/(app)/campaigns/${item.id}`)}
            />
          )}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor={c.goldMid} />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={[styles.emptyIcon, { color: c.textFaint }]}>⚔</Text>
              <Text style={[styles.emptyTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>
                {activeTab === 0 ? 'No active campaigns' : 'Nothing here'}
              </Text>
              <Text style={[styles.emptySub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                {activeTab === 0 ? 'Begin your chronicle by creating a new campaign.' : 'Nothing to show in this category.'}
              </Text>
              {activeTab === 0 && (
                <TouchableOpacity
                  style={[styles.emptyBtn, { backgroundColor: c.goldMid, borderRadius: b.md }]}
                  onPress={() => router.push('/(app)/campaigns/new')}
                >
                  <Text style={[styles.emptyBtnText, { color: c.bg, fontFamily: theme.fonts.btn.family }]}>
                    New Campaign
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  flex:          { flex: 1 },
  header:        { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md },
  screenTitle:   { fontSize: 26, fontWeight: '800', letterSpacing: 1 },
  screenSub:     { fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', marginTop: 2 },
  newBtn:        { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  newBtnText:    { fontSize: 20, fontWeight: '300', lineHeight: 24 },
  pillRow:       { flexDirection: 'row', gap: SPACING.sm, paddingHorizontal: SPACING.lg, paddingBottom: SPACING.md, borderBottomWidth: 1 },
  pill:          { borderWidth: 1, paddingHorizontal: SPACING.md, paddingVertical: 6 },
  pillText:      { fontSize: 11, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' },
  list:          { paddingHorizontal: SPACING.lg, paddingTop: SPACING.md, paddingBottom: SPACING.xxxl },
  loading:       { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty:         { alignItems: 'center', paddingTop: SPACING.xxxl, paddingHorizontal: SPACING.xl, gap: SPACING.md },
  emptyIcon:     { fontSize: 52 },
  emptyTitle:    { fontSize: 18, fontWeight: '700', textAlign: 'center' },
  emptySub:      { fontSize: 13, textAlign: 'center', lineHeight: 20 },
  emptyBtn:      { marginTop: SPACING.sm, paddingHorizontal: SPACING.xl, paddingVertical: SPACING.md },
  emptyBtnText:  { fontSize: 13, fontWeight: '700', letterSpacing: 1 },
})
