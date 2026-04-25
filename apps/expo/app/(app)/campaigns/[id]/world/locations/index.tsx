import { useEffect, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import { Ionicons } from '@expo/vector-icons'
import { useCampaign, useCharacters, useLocations, useUpdateLocation, useUploadLocationImage } from '@runechronicle/api'
import type { CharacterWithPlayer, Location } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { useUserRole } from '@/hooks/useUserRole'
import { SPACING } from '@/constants/designTokens'
import { generateLocationImageUrl, readLocationMeta, writeLocationMeta } from '@/utils/locationMeta'

type PanelTab = 'details' | 'description' | 'notes' | 'npcs' | 'maps' | 'secrets' | 'connections' | 'sessions'

const PANEL_TABS: Array<{ key: PanelTab; label: string }> = [
  { key: 'details', label: 'Details' },
  { key: 'description', label: 'Description' },
  { key: 'notes', label: 'Notes' },
  { key: 'npcs', label: 'NPCs' },
  { key: 'maps', label: 'Maps' },
  { key: 'secrets', label: 'Secrets' },
  { key: 'connections', label: 'Connections' },
  { key: 'sessions', label: 'Sessions' },
]

function formatDate(input: string): string {
  return new Date(input).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

function openCampaignTab(id: string, key: string) {
  if (key === 'overview') router.push(`/(app)/campaigns/${id}`)
  if (key === 'sessions') router.push(`/(app)/campaigns/${id}/sessions`)
  if (key === 'locations') return
  if (key === 'npcs') router.push(`/(app)/campaigns/${id}/world/factions`)
  if (key === 'items') router.push('/(app)/tools/reference')
  if (key === 'maps') router.push(`/(app)/campaigns/${id}/maps`)
  if (key === 'handouts') router.push(`/(app)/campaigns/${id}/notes`)
  if (key === 'notes') router.push(`/(app)/campaigns/${id}/notes`)
  if (key === 'settings') router.push(`/(app)/campaigns/${id}/edit`)
}

export default function LocationsListScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { width } = useWindowDimensions()
  const isDesktop = Platform.OS === 'web' && width >= 1200
  const { data: campaign } = useCampaign(id)
  const { data: locations = [], isLoading } = useLocations(id)
  const { data: npcs = [] } = useCharacters(id, 'npc')
  const updateLocation = useUpdateLocation()
  const uploadLocationImage = useUploadLocationImage()
  const { isDM } = useUserRole(id)

  const [activePanelTab, setActivePanelTab] = useState<PanelTab>('details')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState<string>('')

  useEffect(() => {
    if (!selectedId && locations[0]) setSelectedId(locations[0].id)
    if (selectedId && !locations.find((loc) => loc.id === selectedId) && locations[0]) setSelectedId(locations[0].id)
  }, [locations, selectedId])

  const filteredLocations = useMemo(() => {
    // Players only see revealed locations
    const visible = isDM ? locations : locations.filter((loc) => loc.is_revealed)
    const q = search.trim().toLowerCase()
    if (!q) return visible
    return visible.filter((loc) => {
      const meta = readLocationMeta(loc)
      return (
        loc.name.toLowerCase().includes(q) ||
        (loc.type ?? '').toLowerCase().includes(q) ||
        (meta.meta.region ?? '').toLowerCase().includes(q)
      )
    })
  }, [locations, search, isDM])

  const selectedLocation = useMemo(
    () => filteredLocations.find((loc) => loc.id === selectedId) ?? filteredLocations[0] ?? null,
    [filteredLocations, selectedId]
  )

  useEffect(() => {
    if (!selectedLocation) return
    setSelectedId(selectedLocation.id)
  }, [selectedLocation?.id])

  const metaBundle = selectedLocation ? readLocationMeta(selectedLocation) : null
  const locationMeta = metaBundle?.meta
  const notesText = metaBundle?.notesText ?? ''

  const relatedNpcs = useMemo(() => {
    if (!selectedLocation || !locationMeta) return []
    const chosen = (locationMeta.related_npc_ids ?? []).flatMap((npcId) => {
      const npc = npcs.find((n) => n.id === npcId)
      return npc ? [npc] : []
    })
    return chosen.length > 0 ? chosen : npcs.slice(0, 3)
  }, [locationMeta, npcs, selectedLocation])

  const campaignTabs = [
    { key: 'overview', label: 'Overview' },
    { key: 'sessions', label: 'Sessions' },
    { key: 'locations', label: 'Locations' },
    { key: 'npcs', label: 'NPCs' },
    { key: 'items', label: 'Items' },
    { key: 'maps', label: 'Maps' },
    { key: 'handouts', label: 'Handouts' },
    { key: 'notes', label: 'Notes' },
    { key: 'settings', label: 'Settings' },
  ]

  async function saveLocationMeta(location: Location, patch: Record<string, unknown>) {
    const current = readLocationMeta(location)
    const merged = { ...current.meta, ...patch }
    await updateLocation.mutateAsync({
      id: location.id,
      input: { notes: writeLocationMeta(merged, current.notesText) },
    })
  }

  async function handlePickImage() {
    if (!selectedLocation) return
    try {
      const permResult = await ImagePicker.requestMediaLibraryPermissionsAsync()
      if (!permResult.granted) {
        Alert.alert('Permission required', 'Please allow access to your photo library.')
        return
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.9,
      })
      if (result.canceled || !result.assets[0]) return

      const asset = result.assets[0]
      const uploaded = await uploadLocationImage.mutateAsync({
        campaignId: id,
        locationId: selectedLocation.id,
        uri: asset.uri,
        filename: asset.fileName ?? `location-${Date.now()}.jpg`,
      })
      await saveLocationMeta(selectedLocation, {
        image_url: uploaded,
        map_preview_url: uploaded,
      })
      Alert.alert('Saved', 'Location image uploaded successfully.')
    } catch (err) {
      Alert.alert('Upload failed', (err as Error).message)
    }
  }

  async function handleGenerateImage() {
    if (!selectedLocation) return
    try {
      const generated = generateLocationImageUrl(`${campaign?.name ?? 'campaign'}-${selectedLocation.name}-${Date.now()}`)
      await saveLocationMeta(selectedLocation, {
        image_url: generated,
        map_preview_url: generated,
      })
      Alert.alert('Generated', 'A generated image was applied to this location.')
    } catch (err) {
      Alert.alert('Generation failed', (err as Error).message)
    }
  }

  async function handleShare() {
    if (!selectedLocation) return
    const webUrl = Platform.OS === 'web' && typeof window !== 'undefined'
      ? `${window.location.origin}/campaigns/${id}/world/locations/${selectedLocation.id}`
      : `Campaign: ${campaign?.name ?? ''}\nLocation: ${selectedLocation.name}`
    try {
      await Share.share({
        message: `Check this location from RuneChronicle:\n${webUrl}`,
      })
    } catch (err) {
      Alert.alert('Unable to share', (err as Error).message)
    }
  }

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg }]}>
        <ActivityIndicator color={c.primary} />
      </View>
    )
  }

  if (!selectedLocation) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg, paddingHorizontal: SPACING.lg }]}>
        <Ionicons name="location-outline" size={42} color={c.textFaint} />
        <Text style={[styles.emptyTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>No locations yet</Text>
        <Text style={[styles.emptySubtitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
          Add your first location to start building your world.
        </Text>
        {isDM && (
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: c.primary, borderRadius: b.md }]}
            onPress={() => router.push(`/(app)/campaigns/${id}/world/locations/new`)}
          >
            <Ionicons name="add" size={16} color="#fff" />
            <Text style={[styles.addBtnText, { fontFamily: theme.fonts.btn.family }]}>Add Location</Text>
          </TouchableOpacity>
        )}
      </View>
    )
  }

  const heroImage = locationMeta?.image_url || generateLocationImageUrl(`${selectedLocation.name}-cover`)
  const mapPreview = locationMeta?.map_preview_url || heroImage

  return (
    <View style={[styles.flex, { backgroundColor: c.bg }]}>
      <ScrollView style={styles.flex} contentContainerStyle={[styles.container, { paddingTop: isDesktop ? 20 : 12 }]} showsVerticalScrollIndicator={false}>
        <View style={[styles.topRow, !isDesktop && styles.stack]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.crumb, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Campaigns {'>'} {campaign?.name ?? 'Campaign'}</Text>
            <View style={styles.titleRow}>
              <Text style={[styles.campaignTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{campaign?.name ?? 'Campaign'}</Text>
              <View style={[styles.badge, { borderColor: c.border, borderRadius: b.full, backgroundColor: c.surface }]}>
                <Text style={[styles.badgeText, { color: c.primary, fontFamily: theme.fonts.caption.family }]}>{campaign?.status ?? 'draft'}</Text>
              </View>
            </View>
          </View>
          <View style={[styles.topActions, !isDesktop && styles.stack]}>
            <View style={[styles.searchWrap, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.surface }]}>
              <Ionicons name="search-outline" size={14} color={c.textMuted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search locations..."
                placeholderTextColor={c.textFaint}
                style={[styles.searchInput, { color: c.text, fontFamily: theme.fonts.body.family }]}
              />
            </View>
            <TouchableOpacity style={[styles.iconBtn, { borderColor: c.border, borderRadius: b.md }]} onPress={handleShare}>
              <Ionicons name="share-social-outline" size={14} color={c.text} />
              <Text style={[styles.iconBtnText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>Share</Text>
            </TouchableOpacity>
            {isDM && (
              <TouchableOpacity style={[styles.addBtn, { backgroundColor: c.primary, borderRadius: b.md }]} onPress={() => router.push(`/(app)/campaigns/${id}/world/locations/new`)}>
                <Ionicons name="add" size={16} color="#fff" />
                <Text style={[styles.addBtnText, { fontFamily: theme.fonts.btn.family }]}>Add Location</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={[styles.navTabs, { borderColor: c.border }]}>
          {campaignTabs.map((tab) => {
            const active = tab.key === 'locations'
            return (
              <TouchableOpacity key={tab.key} style={[styles.navTab, active && { borderBottomColor: c.primary }]} onPress={() => openCampaignTab(id, tab.key)}>
                <Text style={[styles.navTabText, { color: active ? c.primary : c.textMuted, fontFamily: theme.fonts.body.family }]}>{tab.label}</Text>
              </TouchableOpacity>
            )
          })}
        </View>

        <View style={[styles.layout, !isDesktop && styles.layoutMobile]}>
          <View style={[styles.leftCol, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
            <View style={styles.leftHeader}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>All Locations</Text>
              <Ionicons name="swap-vertical-outline" size={14} color={c.textMuted} />
            </View>
            <View style={styles.listWrap}>
              {filteredLocations.map((location) => {
                const locationMetaItem = readLocationMeta(location).meta
                const cardImage = locationMetaItem.image_url || generateLocationImageUrl(`${location.name}-card`, 360, 220)
                const active = location.id === selectedLocation.id
                return (
                  <TouchableOpacity
                    key={location.id}
                    style={[
                      styles.locationCard,
                      {
                        borderColor: active ? c.primary : c.border,
                        borderRadius: b.md,
                        backgroundColor: c.bg,
                      },
                    ]}
                    onPress={() => setSelectedId(location.id)}
                  >
                    <Image source={{ uri: cardImage }} style={styles.locationThumb} />
                    <View style={styles.locationInfo}>
                      <Text style={[styles.locationName, { color: c.text, fontFamily: theme.fonts.heading.family }]} numberOfLines={1}>{location.name}</Text>
                      <Text style={[styles.locationSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>{location.type || 'Location'}</Text>
                      <Text style={[styles.locationSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>{locationMetaItem.region || 'Unknown Region'}</Text>
                    </View>
                    <View style={[styles.dot, { backgroundColor: active ? c.primary : c.textFaint }]} />
                  </TouchableOpacity>
                )
              })}
            </View>
          </View>

          <View style={[styles.centerCol, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
            <View style={styles.heroWrap}>
              <Image source={{ uri: heroImage }} style={styles.hero} />
              {isDM && (
                <View style={styles.heroActions}>
                  <TouchableOpacity style={[styles.heroBtn, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg + 'CC' }]} onPress={() => router.push(`/(app)/campaigns/${id}/world/locations/${selectedLocation.id}`)}>
                    <Ionicons name="pencil-outline" size={13} color={c.text} />
                    <Text style={[styles.heroBtnText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>Edit Location</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.heroIconBtn, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg + 'CC' }]} onPress={handlePickImage}>
                    <Ionicons name="cloud-upload-outline" size={14} color={c.text} />
                  </TouchableOpacity>
                  <TouchableOpacity style={[styles.heroIconBtn, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg + 'CC' }]} onPress={handleGenerateImage}>
                    <Ionicons name="sparkles-outline" size={14} color={c.text} />
                  </TouchableOpacity>
                </View>
              )}
              <View style={styles.heroFooter}>
                <Text style={[styles.heroName, { color: '#fff', fontFamily: theme.fonts.heading.family }]}>{selectedLocation.name}</Text>
                <View style={styles.heroMetaRow}>
                  <Text style={[styles.heroMeta, { color: '#E6E6E6', fontFamily: theme.fonts.body.family }]}>{selectedLocation.type || 'Location'}</Text>
                  <Text style={[styles.heroMeta, { color: '#E6E6E6', fontFamily: theme.fonts.body.family }]}>• {locationMeta?.region || 'Unknown Region'}</Text>
                </View>
              </View>
            </View>

            <View style={[styles.panelTabs, { borderColor: c.border }]}>
              {PANEL_TABS.map((tab) => {
                const active = tab.key === activePanelTab
                return (
                  <TouchableOpacity key={tab.key} style={[styles.panelTab, active && { borderBottomColor: c.primary }]} onPress={() => setActivePanelTab(tab.key)}>
                    <Text style={[styles.panelTabText, { color: active ? c.primary : c.textMuted, fontFamily: theme.fonts.body.family }]}>{tab.label}</Text>
                  </TouchableOpacity>
                )
              })}
            </View>

            {activePanelTab === 'details' ? (
              <View style={[styles.contentGrid, !isDesktop && styles.layoutMobile]}>
                <View style={[styles.contentCard, { flex: 1, borderColor: c.border, borderRadius: b.md }]}>
                  <Text style={[styles.contentTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>About</Text>
                  <Text style={[styles.contentText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                    {selectedLocation.description?.trim() || 'No description yet for this location.'}
                  </Text>
                  <View style={styles.kvList}>
                    <View style={styles.kvRow}><Text style={[styles.kvKey, { color: c.textMuted }]}>Type</Text><Text style={[styles.kvVal, { color: c.text }]}>{selectedLocation.type || 'Unknown'}</Text></View>
                    <View style={styles.kvRow}><Text style={[styles.kvKey, { color: c.textMuted }]}>Region</Text><Text style={[styles.kvVal, { color: c.text }]}>{locationMeta?.region || 'Unknown Region'}</Text></View>
                    <View style={styles.kvRow}><Text style={[styles.kvKey, { color: c.textMuted }]}>Size</Text><Text style={[styles.kvVal, { color: c.text }]}>{locationMeta?.size || 'Unknown'}</Text></View>
                    <View style={styles.kvRow}><Text style={[styles.kvKey, { color: c.textMuted }]}>Environment</Text><Text style={[styles.kvVal, { color: c.text }]}>{locationMeta?.environment || 'Unknown'}</Text></View>
                    <View style={styles.kvRow}><Text style={[styles.kvKey, { color: c.textMuted }]}>Population</Text><Text style={[styles.kvVal, { color: c.text }]}>{locationMeta?.population || 'Unknown'}</Text></View>
                    <View style={styles.kvRow}><Text style={[styles.kvKey, { color: c.textMuted }]}>Danger</Text><Text style={[styles.kvVal, { color: c.danger }]}>{locationMeta?.danger_level || 'Moderate'}</Text></View>
                  </View>
                </View>
                <View style={{ flex: 1, gap: SPACING.sm }}>
                  <View style={[styles.contentCard, { borderColor: c.border, borderRadius: b.md }]}>
                    <Text style={[styles.contentTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Key Features</Text>
                    {(locationMeta?.key_features?.length ? locationMeta.key_features : ['Historic landmarks', 'Adventure hooks', 'Distinct atmosphere']).map((feature, idx) => (
                      <View key={`${feature}-${idx}`} style={styles.featureRow}>
                        <View style={[styles.bullet, { backgroundColor: c.primary }]} />
                        <Text style={[styles.contentText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>{feature}</Text>
                      </View>
                    ))}
                  </View>
                  <View style={[styles.contentCard, { borderColor: c.border, borderRadius: b.md }]}>
                    <Text style={[styles.contentTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Connected To</Text>
                    {locationMeta?.connections?.length ? locationMeta.connections.map((connId, idx) => {
                      const connName = locations.find((l: Location) => l.id === connId)?.name ?? connId
                      return (
                        <View key={`${connId}-${idx}`} style={styles.connectionRow}>
                          <Text style={[styles.contentText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{connName}</Text>
                          <Ionicons name="link-outline" size={13} color={c.textMuted} />
                        </View>
                      )
                    }) : (
                      <View style={styles.connectionRow}>
                        <Text style={[styles.contentText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>No connections added yet</Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            ) : null}

            {activePanelTab === 'description' ? (
              <View style={[styles.contentCard, { borderColor: c.border, borderRadius: b.md }]}>
                <Text style={[styles.contentTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Description</Text>
                <Text style={[styles.contentText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                  {selectedLocation.description || 'No description set.'}
                </Text>
              </View>
            ) : null}

            {activePanelTab === 'notes' ? (
              <View style={[styles.contentCard, { borderColor: c.border, borderRadius: b.md }]}>
                <Text style={[styles.contentTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Notes</Text>
                <Text style={[styles.contentText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                  {notesText || 'No notes set for this location.'}
                </Text>
              </View>
            ) : null}

            {activePanelTab === 'npcs' ? (
              <View style={[styles.contentCard, { borderColor: c.border, borderRadius: b.md }]}>
                <Text style={[styles.contentTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Related NPCs</Text>
                {relatedNpcs.length === 0 ? (
                  <Text style={[styles.contentText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>No related NPCs yet.</Text>
                ) : relatedNpcs.map((npc) => (
                  <View key={npc.id} style={styles.npcRow}>
                    <View style={[styles.npcAvatar, { borderColor: c.border, backgroundColor: c.primary + '22' }]}>
                      <Text style={[styles.npcAvatarTxt, { color: c.primary }]}>{npc.name.slice(0, 2).toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.contentText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{npc.name}</Text>
                      <Text style={[styles.smallMuted, { color: c.textMuted }]}>{npc.race || npc.class || 'NPC'}</Text>
                    </View>
                  </View>
                ))}
              </View>
            ) : null}

            {activePanelTab === 'maps' ? (
              <View style={[styles.contentCard, { borderColor: c.border, borderRadius: b.md }]}>
                <Text style={[styles.contentTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Map Preview</Text>
                <Image source={{ uri: mapPreview }} style={styles.inlineMap} />
                <TouchableOpacity style={[styles.openBtn, { borderColor: c.primary + '66', borderRadius: b.md }]} onPress={() => router.push(`/(app)/campaigns/${id}/maps`)}>
                  <Ionicons name="open-outline" size={14} color={c.primary} />
                  <Text style={[styles.openBtnText, { color: c.primary, fontFamily: theme.fonts.btn.family }]}>Open Map</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            {activePanelTab === 'secrets' ? (
              <View style={[styles.contentCard, { borderColor: c.border, borderRadius: b.md }]}>
                <Text style={[styles.contentTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Secrets</Text>
                <Text style={[styles.contentText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                  {selectedLocation.is_revealed
                    ? 'This location is visible to players. Use hidden notes for GM-only secrets.'
                    : 'This location is hidden from players. You can keep private details here.'}
                </Text>
              </View>
            ) : null}

            {activePanelTab === 'connections' ? (
              <View style={[styles.contentCard, { borderColor: c.border, borderRadius: b.md }]}>
                <Text style={[styles.contentTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Connections</Text>
                {locationMeta?.connections?.length ? locationMeta.connections.map((connId, idx) => {
                  const connLoc = locations.find((l: Location) => l.id === connId)
                  const connName = connLoc?.name ?? connId
                  return (
                    <TouchableOpacity key={`${connId}-${idx}`} style={styles.connectionRow} onPress={() => connLoc && setSelectedId(connLoc.id)}>
                      <Text style={[styles.contentText, { color: connLoc ? c.primary : c.text, fontFamily: theme.fonts.body.family }]}>{connName}</Text>
                      <Ionicons name="arrow-forward-outline" size={13} color={c.textMuted} />
                    </TouchableOpacity>
                  )
                }) : (
                  <View style={styles.connectionRow}>
                    <Text style={[styles.contentText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>No connected locations</Text>
                  </View>
                )}
              </View>
            ) : null}

            {activePanelTab === 'sessions' ? (
              <View style={[styles.contentCard, { borderColor: c.border, borderRadius: b.md }]}>
                <Text style={[styles.contentTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Session Relevance</Text>
                <Text style={[styles.contentText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                  Track which sessions reference this location from the Sessions and Notes pages.
                </Text>
              </View>
            ) : null}
          </View>

          <View style={[styles.rightCol, !isDesktop && styles.rightColMobile]}>
            <View style={[styles.sideCard, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Location Summary</Text>
              <View style={styles.summaryRow}><Text style={[styles.summaryKey, { color: c.textMuted }]}>Type</Text><Text style={[styles.summaryVal, { color: c.text }]}>{selectedLocation.type || 'Unknown'}</Text></View>
              <View style={styles.summaryRow}><Text style={[styles.summaryKey, { color: c.textMuted }]}>Region</Text><Text style={[styles.summaryVal, { color: c.text }]}>{locationMeta?.region || 'Unknown Region'}</Text></View>
              <View style={styles.summaryRow}><Text style={[styles.summaryKey, { color: c.textMuted }]}>Size</Text><Text style={[styles.summaryVal, { color: c.text }]}>{locationMeta?.size || 'Unknown'}</Text></View>
              <View style={styles.summaryRow}><Text style={[styles.summaryKey, { color: c.textMuted }]}>Danger Level</Text><Text style={[styles.summaryVal, { color: c.danger }]}>{locationMeta?.danger_level || 'Moderate'}</Text></View>
              <View style={styles.summaryRow}><Text style={[styles.summaryKey, { color: c.textMuted }]}>Visibility</Text><Text style={[styles.summaryVal, { color: c.text }]}>{selectedLocation.is_revealed ? 'Players' : 'GM Only'}</Text></View>
              <View style={styles.summaryRow}><Text style={[styles.summaryKey, { color: c.textMuted }]}>Added</Text><Text style={[styles.summaryVal, { color: c.text }]}>{formatDate(selectedLocation.created_at)}</Text></View>
              <View style={styles.summaryRow}><Text style={[styles.summaryKey, { color: c.textMuted }]}>Last Updated</Text><Text style={[styles.summaryVal, { color: c.text }]}>{formatDate(selectedLocation.updated_at)}</Text></View>
            </View>

            <View style={[styles.sideCard, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Map Preview</Text>
              <Image source={{ uri: mapPreview }} style={styles.sideMap} />
              <TouchableOpacity style={[styles.openBtn, { borderColor: c.primary + '66', borderRadius: b.md }]} onPress={() => router.push(`/(app)/campaigns/${id}/maps`)}>
                <Ionicons name="open-outline" size={14} color={c.primary} />
                <Text style={[styles.openBtnText, { color: c.primary, fontFamily: theme.fonts.btn.family }]}>Open Map</Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.sideCard, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Related NPCs ({relatedNpcs.length})</Text>
              {relatedNpcs.length === 0 ? (
                <Text style={[styles.contentText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>No related NPCs yet.</Text>
              ) : (
                relatedNpcs.map((npc) => (
                  <View key={npc.id} style={styles.npcRow}>
                    <View style={[styles.npcAvatar, { borderColor: c.border, backgroundColor: c.primary + '22' }]}>
                      <Text style={[styles.npcAvatarTxt, { color: c.primary }]}>{npc.name.slice(0, 2).toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.contentText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{npc.name}</Text>
                      <Text style={[styles.smallMuted, { color: c.textMuted }]}>{npc.race || npc.class || 'NPC'}</Text>
                    </View>
                  </View>
                ))
              )}
              <TouchableOpacity style={[styles.openBtn, { borderColor: c.primary + '66', borderRadius: b.md }]} onPress={() => router.push(`/(app)/campaigns/${id}/world/factions`)}>
                <Text style={[styles.openBtnText, { color: c.primary, fontFamily: theme.fonts.btn.family }]}>View NPCs</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxxl, gap: SPACING.md },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  stack: { flexDirection: 'column', alignItems: 'stretch' },
  crumb: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 4 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  campaignTitle: { fontSize: 44, fontWeight: '800' },
  badge: { borderWidth: 1, height: 26, paddingHorizontal: 10, alignItems: 'center', justifyContent: 'center' },
  badgeText: { fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchWrap: { width: 280, borderWidth: 1, height: 40, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  searchInput: { flex: 1, fontSize: 13 },
  iconBtn: { borderWidth: 1, height: 40, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  iconBtnText: { fontSize: 12, fontWeight: '700' },
  addBtn: { height: 40, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  addBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  navTabs: { borderBottomWidth: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 4, paddingBottom: 2 },
  navTab: { paddingHorizontal: 8, paddingVertical: 10, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  navTabText: { fontSize: 13 },
  layout: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  layoutMobile: { flexDirection: 'column' },
  leftCol: { width: 320, borderWidth: 1, padding: SPACING.sm, gap: SPACING.sm },
  leftHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4, paddingVertical: 2 },
  sectionTitle: { fontSize: 36, fontWeight: '800' },
  listWrap: { gap: 8 },
  locationCard: { borderWidth: 1, padding: 8, flexDirection: 'row', alignItems: 'center', gap: 10 },
  locationThumb: { width: 92, height: 72, borderRadius: 8, resizeMode: 'cover' },
  locationInfo: { flex: 1 },
  locationName: { fontSize: 15, fontWeight: '700' },
  locationSub: { fontSize: 12, marginTop: 2 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  centerCol: { flex: 1, borderWidth: 1, padding: SPACING.sm, gap: SPACING.sm },
  heroWrap: { position: 'relative', overflow: 'hidden', borderRadius: 12 },
  hero: { width: '100%', height: 260, resizeMode: 'cover' },
  heroActions: { position: 'absolute', top: 10, right: 10, flexDirection: 'row', gap: 8 },
  heroBtn: { borderWidth: 1, height: 36, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  heroBtnText: { fontSize: 11, fontWeight: '700' },
  heroIconBtn: { width: 36, height: 36, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  heroFooter: { position: 'absolute', left: 14, bottom: 14 },
  heroName: { fontSize: 46, fontWeight: '800' },
  heroMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  heroMeta: { fontSize: 13 },
  panelTabs: { borderBottomWidth: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 2 },
  panelTab: { paddingHorizontal: 8, paddingVertical: 8, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  panelTabText: { fontSize: 12 },
  contentGrid: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.sm },
  contentCard: { borderWidth: 1, padding: SPACING.sm, gap: 8 },
  contentTitle: { fontSize: 28, fontWeight: '800' },
  contentText: { fontSize: 13, lineHeight: 20 },
  kvList: { marginTop: 8, gap: 4 },
  kvRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kvKey: { fontSize: 12 },
  kvVal: { fontSize: 12, fontWeight: '600' },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 26 },
  bullet: { width: 6, height: 6, borderRadius: 3 },
  connectionRow: { minHeight: 30, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  npcRow: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 10 },
  npcAvatar: { width: 34, height: 34, borderRadius: 17, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  npcAvatarTxt: { fontSize: 11, fontWeight: '800' },
  smallMuted: { fontSize: 11 },
  inlineMap: { width: '100%', height: 200, borderRadius: 8, resizeMode: 'cover' },
  openBtn: { borderWidth: 1, height: 38, marginTop: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  openBtnText: { fontSize: 12, fontWeight: '700' },
  rightCol: { width: 320, gap: SPACING.md },
  rightColMobile: { width: '100%' },
  sideCard: { borderWidth: 1, padding: SPACING.sm, gap: 8 },
  summaryRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 24, gap: 8 },
  summaryKey: { fontSize: 12 },
  summaryVal: { fontSize: 12, fontWeight: '600', flex: 1, textAlign: 'right' },
  sideMap: { width: '100%', height: 160, borderRadius: 8, resizeMode: 'cover' },
  emptyTitle: { marginTop: 10, fontSize: 34, fontWeight: '800' },
  emptySubtitle: { marginTop: 6, textAlign: 'center', fontSize: 13 },
})
