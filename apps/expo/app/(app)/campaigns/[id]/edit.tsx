import { useEffect, useMemo, useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native'
import * as ImagePicker from 'expo-image-picker'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { useCampaign, useUpdateCampaign, useUpdateCampaignStatus, useUploadCampaignImage } from '@runechronicle/api'
import type { CampaignStatus } from '@runechronicle/types'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'

type EditTab = 'overview' | 'players' | 'sessions' | 'world' | 'npcs' | 'locations' | 'maps' | 'items' | 'handouts' | 'notes' | 'settings'
type Handout = { title: string; url: string }

const TABS: Array<{ key: EditTab; label: string }> = [
  { key: 'overview', label: 'Overview' },
  { key: 'players', label: 'Players' },
  { key: 'sessions', label: 'Sessions' },
  { key: 'world', label: 'World & Lore' },
  { key: 'npcs', label: 'NPCs' },
  { key: 'locations', label: 'Locations' },
  { key: 'maps', label: 'Maps' },
  { key: 'items', label: 'Items' },
  { key: 'handouts', label: 'Handouts' },
  { key: 'notes', label: 'Notes' },
  { key: 'settings', label: 'Settings' },
]

const STATUS_OPTIONS: CampaignStatus[] = ['draft', 'active', 'paused', 'ended', 'archived']
const GAME_SYSTEMS = ['D&D 5e', 'Pathfinder 2e', 'Custom']
const LEVEL_RANGES = ['1-3', '3-5', '5-10', '10-15', '15-20']
const PLAY_STYLES = ['Story Focused', 'Balanced', 'Combat Heavy', 'Roleplay Heavy', 'Exploration']
const TIME_ZONES = ['UTC', 'Asia/Manila (UTC+8)', 'EST (UTC-5)', 'PST (UTC-8)']

function toStringValue(value: unknown, fallback = ''): string {
  return typeof value === 'string' && value.trim().length > 0 ? value : fallback
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((v): v is string => typeof v === 'string' && v.trim().length > 0).map((v) => v.trim())
}

function toHandoutArray(value: unknown): Handout[] {
  if (!Array.isArray(value)) return []
  return value
    .map((item) => {
      if (!item || typeof item !== 'object') return null
      const title = toStringValue((item as Record<string, unknown>).title)
      const url = toStringValue((item as Record<string, unknown>).url)
      if (!title && !url) return null
      return { title: title || 'Untitled handout', url }
    })
    .filter((item): item is Handout => Boolean(item))
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

export default function EditCampaignScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { width } = useWindowDimensions()
  const isDesktop = Platform.OS === 'web' && width >= 1200
  const { theme } = useTheme()
  const c = theme.colors
  const b = theme.borders
  const { data: campaign, isLoading } = useCampaign(id)
  const updateCampaign = useUpdateCampaign()
  const uploadCampaignImage = useUploadCampaignImage()
  const updateStatus = useUpdateCampaignStatus()

  const [activeTab, setActiveTab] = useState<EditTab>('overview')
  const [hasHydrated, setHasHydrated] = useState(false)

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [gameSystem, setGameSystem] = useState('D&D 5e')
  const [isPublicJoin, setIsPublicJoin] = useState(false)
  const [status, setStatus] = useState<CampaignStatus>('draft')
  const [tags, setTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState('')

  const [startDate, setStartDate] = useState('')
  const [timeZone, setTimeZone] = useState('UTC')
  const [levelRange, setLevelRange] = useState('1-3')
  const [playStyle, setPlayStyle] = useState('Balanced')
  const [sessionsPlayed, setSessionsPlayed] = useState('0')
  const [totalPlaytime, setTotalPlaytime] = useState('0h')
  const [nextSession, setNextSession] = useState('')
  const [lastSession, setLastSession] = useState('')

  const [hooks, setHooks] = useState<string[]>([])
  const [newHook, setNewHook] = useState('')
  const [handouts, setHandouts] = useState<Handout[]>([])
  const [newHandoutTitle, setNewHandoutTitle] = useState('')
  const [newHandoutUrl, setNewHandoutUrl] = useState('')

  const [imageUri, setImageUri] = useState<string | null>(null)
  const [imageFilename, setImageFilename] = useState<string | null>(null)
  const [removeImage, setRemoveImage] = useState(false)

  const settings = useMemo(() => (campaign?.settings ?? {}) as Record<string, unknown>, [campaign?.settings])

  useEffect(() => {
    if (!campaign || hasHydrated) return
    setName(campaign.name ?? '')
    setDescription(campaign.description ?? '')
    setStatus(campaign.status)
    setIsPublicJoin(toStringValue(settings.join_mode, 'private') === 'public')
    setGameSystem(toStringValue(settings.game_system, 'D&D 5e'))
    setTags(toStringArray(settings.tags))
    setStartDate(toStringValue(settings.start_date, campaign.started_at?.slice(0, 10) ?? campaign.created_at.slice(0, 10)))
    setTimeZone(toStringValue(settings.timezone, 'UTC'))
    setLevelRange(toStringValue(settings.level_range, '1-3'))
    setPlayStyle(toStringValue(settings.play_style, 'Balanced'))
    setSessionsPlayed(String(settings.sessions_played ?? '0'))
    setTotalPlaytime(toStringValue(settings.total_playtime, '0h'))
    setNextSession(toStringValue(settings.next_session))
    setLastSession(toStringValue(settings.last_session))
    setHooks(toStringArray(settings.campaign_hooks))
    setHandouts(toHandoutArray(settings.handouts))
    setHasHydrated(true)
  }, [campaign, hasHydrated, settings])

  const coverImageUrl = removeImage ? null : (imageUri ?? campaign?.image_url ?? null)
  const saving = updateCampaign.isPending || uploadCampaignImage.isPending || updateStatus.isPending

  function cycleOption(current: string, options: string[], setter: (next: string) => void) {
    const idx = options.findIndex((option) => option === current)
    const next = options[(idx + 1) % options.length]
    setter(next)
  }

  function handleAddTag() {
    const tag = newTag.trim()
    if (!tag) return
    if (tags.some((existing) => existing.toLowerCase() === tag.toLowerCase())) {
      setNewTag('')
      return
    }
    setTags((prev) => [...prev, tag])
    setNewTag('')
  }

  function handleAddHook() {
    const value = newHook.trim()
    if (!value) return
    setHooks((prev) => [...prev, value])
    setNewHook('')
  }

  function handleAddHandout() {
    const title = newHandoutTitle.trim()
    const url = normalizeUrl(newHandoutUrl)
    if (!title && !url) return
    setHandouts((prev) => [...prev, { title: title || 'Untitled handout', url }])
    setNewHandoutTitle('')
    setNewHandoutUrl('')
  }

  async function handleOpenHandout(url: string) {
    if (!url) {
      Alert.alert('No URL set', 'Add a URL for this handout first.')
      return
    }
    try {
      await Linking.openURL(normalizeUrl(url))
    } catch {
      Alert.alert('Invalid URL', 'Could not open this handout URL.')
    }
  }

  async function handlePickImage() {
    const permResult = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!permResult.granted) {
      Alert.alert('Permission required', 'Please allow access to your photo library.')
      return
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.85,
    })
    if (result.canceled || !result.assets[0]) return
    const asset = result.assets[0]
    setImageUri(asset.uri)
    setImageFilename(asset.fileName ?? `campaign-${Date.now()}.jpg`)
    setRemoveImage(false)
  }

  function handleRemoveImage() {
    setImageUri(null)
    setImageFilename(null)
    setRemoveImage(true)
  }

  async function handleSave() {
    if (!id) return
    if (!name.trim()) {
      Alert.alert('Campaign name required', 'Please enter a campaign name.')
      return
    }
    try {
      let uploadedUrl: string | undefined
      if (imageUri && imageFilename) {
        uploadedUrl = await uploadCampaignImage.mutateAsync({
          campaignId: id,
          uri: imageUri,
          filename: imageFilename,
        })
      }

      const mergedSettings: Record<string, unknown> = {
        ...settings,
        join_mode: isPublicJoin ? 'public' : 'private',
        game_system: gameSystem,
        tags,
        start_date: startDate,
        timezone: timeZone,
        level_range: levelRange,
        play_style: playStyle,
        sessions_played: Number.isNaN(Number(sessionsPlayed)) ? 0 : Number(sessionsPlayed),
        total_playtime: totalPlaytime,
        next_session: nextSession,
        last_session: lastSession,
        campaign_hooks: hooks,
        handouts,
      }

      if (removeImage && !uploadedUrl) {
        mergedSettings.cover_image_url = null
      }

      await updateCampaign.mutateAsync({
        id,
        input: {
          name: name.trim(),
          description: description.trim() || undefined,
          settings: mergedSettings,
          ...(uploadedUrl ? { image_url: uploadedUrl } : {}),
        },
      })

      if (status !== campaign?.status) {
        await updateStatus.mutateAsync({ id, status })
      }

      Alert.alert('Saved', 'Campaign changes have been updated.')
      router.replace(`/(app)/campaigns/${id}`)
    } catch (err) {
      Alert.alert('Save failed', (err as Error).message)
    }
  }

  function handleArchive() {
    if (!id) return
    Alert.alert('Archive Campaign', 'This will hide the campaign from active lists. Continue?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Archive',
        style: 'destructive',
        onPress: async () => {
          try {
            await updateStatus.mutateAsync({ id, status: 'archived' })
            Alert.alert('Archived', 'Campaign archived successfully.')
            router.replace('/(app)/campaigns')
          } catch (err) {
            Alert.alert('Archive failed', (err as Error).message)
          }
        },
      },
    ])
  }

  function navigateForTab(tab: EditTab) {
    if (!id) return
    const destination: Record<Exclude<EditTab, 'overview' | 'settings'>, string> = {
      players: `/(app)/campaigns/${id}/members`,
      sessions: `/(app)/campaigns/${id}/sessions`,
      world: `/(app)/campaigns/${id}/world`,
      npcs: `/(app)/campaigns/${id}/world/factions`,
      locations: `/(app)/campaigns/${id}/world/locations`,
      maps: `/(app)/campaigns/${id}/maps`,
      items: '/(app)/tools/reference',
      handouts: `/(app)/campaigns/${id}/notes`,
      notes: `/(app)/campaigns/${id}/notes`,
    }

    if (tab === 'settings') {
      setActiveTab('overview')
      return
    }

    if (tab !== 'overview') {
      router.push(destination[tab] as never)
    }
  }

  if (isLoading || !campaign) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg }]}>
        <ActivityIndicator color={c.primary} />
      </View>
    )
  }

  return (
    <KeyboardAvoidingView style={[styles.flex, { backgroundColor: c.bg }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.flex} contentContainerStyle={[styles.container, { paddingTop: isDesktop ? 22 : 14 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.breadcrumb, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Campaigns {'>'} {campaign.name} {'>'} Edit Campaign</Text>
            <Text style={[styles.title, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Edit Campaign</Text>
            <Text style={[styles.subTitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Update your campaign details, settings, and content.</Text>
          </View>
          <View style={[styles.actionRow, !isDesktop && styles.actionRowMobile]}>
            <TouchableOpacity style={[styles.actionBtn, { borderColor: c.border, borderRadius: b.md }]} onPress={() => router.back()}>
              <Text style={[styles.actionText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, { borderColor: c.border, borderRadius: b.md }]} onPress={() => router.push(`/(app)/campaigns/${id}` as never)}>
              <Text style={[styles.actionText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>Preview Campaign</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.saveBtn, { backgroundColor: c.primary, borderRadius: b.md }]} onPress={handleSave} disabled={saving}>
              <Text style={[styles.saveText, { fontFamily: theme.fonts.btn.family }]}>{saving ? 'Saving...' : 'Save Changes'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.tabBar, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.surface }]}>
          {TABS.map((tab) => {
            const active = tab.key === activeTab
            return (
              <TouchableOpacity
                key={tab.key}
                style={[styles.tabBtn, active && { borderBottomColor: c.primary }]}
                onPress={() => {
                  setActiveTab(tab.key)
                  if (tab.key !== 'overview') navigateForTab(tab.key)
                }}
              >
                <Text style={[styles.tabText, { color: active ? c.primary : c.textMuted, fontFamily: theme.fonts.body.family }]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            )
          })}
        </View>

        <View style={[styles.grid, !isDesktop && styles.gridMobile]}>
          <View style={styles.mainCol}>
            <View style={[styles.card, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Basic Information</Text>
              <View style={[styles.split, !isDesktop && styles.splitMobile]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Campaign Name *</Text>
                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="Campaign name"
                    placeholderTextColor={c.textFaint}
                    style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Game System</Text>
                  <TouchableOpacity
                    style={[styles.inputBtn, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg }]}
                    onPress={() => cycleOption(gameSystem, GAME_SYSTEMS, setGameSystem)}
                  >
                    <Text style={[styles.inputBtnText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{gameSystem}</Text>
                    <Ionicons name="chevron-down" size={14} color={c.textMuted} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={[styles.split, !isDesktop && styles.splitMobile]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Dungeon Master</Text>
                  <View style={[styles.inputBtn, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg }]}>
                    <Text style={[styles.inputBtnText, { color: c.text, fontFamily: theme.fonts.body.family }]}>
                      {campaign.dungeon_master?.display_name ?? campaign.dungeon_master?.username ?? 'You'}
                    </Text>
                    <Ionicons name="person-outline" size={14} color={c.textMuted} />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Campaign Visibility</Text>
                  <TouchableOpacity
                    style={[styles.inputBtn, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg }]}
                    onPress={() => setIsPublicJoin((v) => !v)}
                  >
                    <Text style={[styles.inputBtnText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{isPublicJoin ? 'Public' : 'Private'}</Text>
                    <Ionicons name={isPublicJoin ? 'globe-outline' : 'lock-closed-outline'} size={14} color={c.textMuted} />
                  </TouchableOpacity>
                  <Text style={[styles.miniHelp, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
                    {isPublicJoin ? 'Anyone with URL/QR can join.' : 'Only invited players can join.'}
                  </Text>
                </View>
              </View>

              <View style={[styles.split, !isDesktop && styles.splitMobile]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Campaign Description</Text>
                  <TextInput
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    maxLength={1000}
                    placeholder="Describe your campaign..."
                    placeholderTextColor={c.textFaint}
                    style={[styles.textarea, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]}
                  />
                  <Text style={[styles.counter, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>{description.length} / 1000</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Campaign Tags</Text>
                  <View style={[styles.tagWrap, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg }]}>
                    {tags.map((tag) => (
                      <View key={tag} style={[styles.tagChip, { borderColor: c.border, borderRadius: b.full, backgroundColor: c.surface }]}>
                        <Text style={[styles.tagText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{tag}</Text>
                        <TouchableOpacity onPress={() => setTags((prev) => prev.filter((t) => t !== tag))}>
                          <Ionicons name="close" size={12} color={c.textMuted} />
                        </TouchableOpacity>
                      </View>
                    ))}
                    <View style={styles.tagInputRow}>
                      <TextInput
                        value={newTag}
                        onChangeText={setNewTag}
                        placeholder="Add tag"
                        placeholderTextColor={c.textFaint}
                        style={[styles.tagInput, { color: c.text, fontFamily: theme.fonts.body.family }]}
                        onSubmitEditing={handleAddTag}
                      />
                      <TouchableOpacity style={[styles.plusBtn, { borderColor: c.border, borderRadius: b.full }]} onPress={handleAddTag}>
                        <Ionicons name="add" size={14} color={c.primary} />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>
            </View>

            <View style={[styles.card, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Campaign Details</Text>
              <View style={[styles.triple, !isDesktop && styles.tripleMobile]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Starting Date</Text>
                  <TextInput value={startDate} onChangeText={setStartDate} placeholder="YYYY-MM-DD" placeholderTextColor={c.textFaint} style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Current Level Range</Text>
                  <TouchableOpacity style={[styles.inputBtn, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg }]} onPress={() => cycleOption(levelRange, LEVEL_RANGES, setLevelRange)}>
                    <Text style={[styles.inputBtnText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{levelRange}</Text>
                    <Ionicons name="chevron-down" size={14} color={c.textMuted} />
                  </TouchableOpacity>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Sessions Played</Text>
                  <TextInput value={sessionsPlayed} onChangeText={setSessionsPlayed} keyboardType="number-pad" placeholder="0" placeholderTextColor={c.textFaint} style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]} />
                </View>
              </View>

              <View style={[styles.triple, !isDesktop && styles.tripleMobile]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Time Zone</Text>
                  <TouchableOpacity style={[styles.inputBtn, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg }]} onPress={() => cycleOption(timeZone, TIME_ZONES, setTimeZone)}>
                    <Text style={[styles.inputBtnText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{timeZone}</Text>
                    <Ionicons name="chevron-down" size={14} color={c.textMuted} />
                  </TouchableOpacity>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Play Style</Text>
                  <TouchableOpacity style={[styles.inputBtn, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg }]} onPress={() => cycleOption(playStyle, PLAY_STYLES, setPlayStyle)}>
                    <Text style={[styles.inputBtnText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{playStyle}</Text>
                    <Ionicons name="chevron-down" size={14} color={c.textMuted} />
                  </TouchableOpacity>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Total Playtime</Text>
                  <TextInput value={totalPlaytime} onChangeText={setTotalPlaytime} placeholder="24h 30m" placeholderTextColor={c.textFaint} style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]} />
                </View>
              </View>

              <View style={[styles.split, !isDesktop && styles.splitMobile]}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Next Session</Text>
                  <TextInput value={nextSession} onChangeText={setNextSession} placeholder="May 24, 2026 • 7:00 PM" placeholderTextColor={c.textFaint} style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Last Session</Text>
                  <TextInput value={lastSession} onChangeText={setLastSession} placeholder="May 12, 2026" placeholderTextColor={c.textFaint} style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]} />
                </View>
              </View>
            </View>

            <View style={[styles.split, !isDesktop && styles.splitMobile]}>
              <View style={[styles.card, { flex: 1, borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
                <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Campaign Hooks</Text>
                {hooks.map((hook, idx) => (
                  <View key={`${hook}-${idx}`} style={[styles.listItem, { borderColor: c.border }]}>
                    <Text style={[styles.listText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{hook}</Text>
                    <View style={styles.listActions}>
                      <TouchableOpacity onPress={() => { setNewHook(hook); setHooks((prev) => prev.filter((_, i) => i !== idx)) }}>
                        <Ionicons name="pencil-outline" size={14} color={c.textMuted} />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => setHooks((prev) => prev.filter((_, i) => i !== idx))}>
                        <Ionicons name="trash-outline" size={14} color={c.danger} />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
                <View style={styles.newRow}>
                  <TextInput
                    value={newHook}
                    onChangeText={setNewHook}
                    placeholder="Add campaign hook"
                    placeholderTextColor={c.textFaint}
                    style={[styles.input, styles.flexGrow, { marginBottom: 0, color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]}
                    onSubmitEditing={handleAddHook}
                  />
                  <TouchableOpacity style={[styles.sideBtn, { borderColor: c.primary, borderRadius: b.md }]} onPress={handleAddHook}>
                    <Ionicons name="add" size={16} color={c.primary} />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={[styles.card, { flex: 1, borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
                <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Important Links & Handouts</Text>
                {handouts.map((handout, idx) => (
                  <View key={`${handout.title}-${idx}`} style={[styles.listItem, { borderColor: c.border }]}>
                    <Text style={[styles.listText, { color: c.text, fontFamily: theme.fonts.body.family }]} numberOfLines={1}>{handout.title}</Text>
                    <View style={styles.listActions}>
                      <TouchableOpacity onPress={() => handleOpenHandout(handout.url)}>
                        <Ionicons name="open-outline" size={14} color={c.textMuted} />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => setHandouts((prev) => prev.filter((_, i) => i !== idx))}>
                        <Ionicons name="trash-outline" size={14} color={c.danger} />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
                <TextInput value={newHandoutTitle} onChangeText={setNewHandoutTitle} placeholder="Handout title" placeholderTextColor={c.textFaint} style={[styles.input, { color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]} />
                <View style={styles.newRow}>
                  <TextInput
                    value={newHandoutUrl}
                    onChangeText={setNewHandoutUrl}
                    placeholder="https://example.com/handout"
                    placeholderTextColor={c.textFaint}
                    style={[styles.input, styles.flexGrow, { marginBottom: 0, color: c.text, borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg, fontFamily: theme.fonts.body.family }]}
                    onSubmitEditing={handleAddHandout}
                  />
                  <TouchableOpacity style={[styles.sideBtn, { borderColor: c.primary, borderRadius: b.md }]} onPress={handleAddHandout}>
                    <Ionicons name="add" size={16} color={c.primary} />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>

          <View style={[styles.sideCol, !isDesktop && styles.sideColMobile]}>
            <View style={[styles.card, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Campaign Image</Text>
              <TouchableOpacity style={[styles.imageFrame, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg }]} onPress={handlePickImage}>
                {coverImageUrl ? (
                  <Image source={{ uri: coverImageUrl }} style={styles.imagePreview} />
                ) : (
                  <View style={styles.placeholderWrap}>
                    <Ionicons name="image-outline" size={28} color={c.textFaint} />
                    <Text style={[styles.placeholderText, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>No image uploaded</Text>
                  </View>
                )}
              </TouchableOpacity>
              <View style={styles.sideButtons}>
                <TouchableOpacity style={[styles.smallActionBtn, { borderColor: c.border, borderRadius: b.md }]} onPress={handlePickImage}>
                  <Ionicons name="cloud-upload-outline" size={14} color={c.textMuted} />
                  <Text style={[styles.smallActionText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>Change Image</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.smallActionBtn, { borderColor: c.danger + '66', borderRadius: b.md }]} onPress={handleRemoveImage}>
                  <Ionicons name="trash-outline" size={14} color={c.danger} />
                  <Text style={[styles.smallActionText, { color: c.danger, fontFamily: theme.fonts.btn.family }]}>Remove Image</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={[styles.card, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Campaign Status</Text>
              <TouchableOpacity style={[styles.inputBtn, { borderColor: c.border, borderRadius: b.md, backgroundColor: c.bg }]} onPress={() => cycleOption(status, STATUS_OPTIONS, (v) => setStatus(v as CampaignStatus))}>
                <Text style={[styles.inputBtnText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{status.charAt(0).toUpperCase() + status.slice(1)}</Text>
                <Ionicons name="chevron-down" size={14} color={c.textMuted} />
              </TouchableOpacity>
              <View style={[styles.metaRow, { borderColor: c.border }]}>
                <Text style={[styles.metaKey, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Campaign Created</Text>
                <Text style={[styles.metaVal, { color: c.text, fontFamily: theme.fonts.body.family }]}>{campaign.created_at.slice(0, 10)}</Text>
              </View>
              <View style={[styles.metaRow, { borderColor: c.border }]}>
                <Text style={[styles.metaKey, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Next Session</Text>
                <Text style={[styles.metaVal, { color: c.text, fontFamily: theme.fonts.body.family }]}>{nextSession || 'Not set'}</Text>
              </View>
              <View style={[styles.metaRow, { borderColor: c.border }]}>
                <Text style={[styles.metaKey, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Last Session</Text>
                <Text style={[styles.metaVal, { color: c.text, fontFamily: theme.fonts.body.family }]}>{lastSession || 'Not set'}</Text>
              </View>
            </View>

            <View style={[styles.card, { borderColor: c.border, borderRadius: b.lg, backgroundColor: c.surface }]}>
              <Text style={[styles.sectionTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Archive Campaign</Text>
              <Text style={[styles.subTitle, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                Archiving hides the campaign from active lists. You can still access data later.
              </Text>
              <TouchableOpacity style={[styles.archiveBtn, { borderColor: c.danger + '66', borderRadius: b.md }]} onPress={handleArchive}>
                <Ionicons name="archive-outline" size={14} color={c.danger} />
                <Text style={[styles.archiveText, { color: c.danger, fontFamily: theme.fonts.btn.family }]}>Archive Campaign</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxxl, gap: SPACING.md },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  breadcrumb: { fontSize: 11, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.7 },
  title: { fontSize: 44, fontWeight: '800' },
  subTitle: { marginTop: 4, fontSize: 14, lineHeight: 20 },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  actionRowMobile: { flexDirection: 'column', alignItems: 'stretch', minWidth: 160 },
  actionBtn: { borderWidth: 1, minWidth: 110, height: 40, alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACING.md },
  actionText: { fontSize: 12, fontWeight: '700' },
  saveBtn: { minWidth: 120, height: 40, alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACING.md },
  saveText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  tabBar: { borderWidth: 1, flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 6, paddingVertical: 4 },
  tabBtn: { paddingHorizontal: 10, paddingVertical: 8, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  tabText: { fontSize: 13 },
  grid: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  gridMobile: { flexDirection: 'column' },
  mainCol: { flex: 1, gap: SPACING.md },
  sideCol: { width: 360, gap: SPACING.md },
  sideColMobile: { width: '100%' },
  card: { borderWidth: 1, padding: SPACING.md, gap: SPACING.sm },
  sectionTitle: { fontSize: 32, fontWeight: '800' },
  split: { flexDirection: 'row', gap: SPACING.sm },
  splitMobile: { flexDirection: 'column' },
  triple: { flexDirection: 'row', gap: SPACING.sm },
  tripleMobile: { flexDirection: 'column' },
  label: { fontSize: 11, marginTop: 4, marginBottom: 6, textTransform: 'uppercase', letterSpacing: 0.8 },
  miniHelp: { fontSize: 10, marginTop: 4 },
  input: { borderWidth: 1, height: 42, paddingHorizontal: 12, fontSize: 14, marginBottom: 8 },
  inputBtn: { borderWidth: 1, height: 42, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  inputBtnText: { fontSize: 14 },
  textarea: { borderWidth: 1, minHeight: 132, paddingHorizontal: 12, paddingVertical: 10, textAlignVertical: 'top', fontSize: 14 },
  counter: { fontSize: 10, marginTop: 4, textAlign: 'right' },
  tagWrap: { borderWidth: 1, minHeight: 132, padding: 8, gap: 8 },
  tagChip: { borderWidth: 1, height: 28, alignSelf: 'flex-start', paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 6 },
  tagText: { fontSize: 12 },
  tagInputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tagInput: { flex: 1, height: 36, fontSize: 13, paddingHorizontal: 10 },
  plusBtn: { width: 30, height: 30, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  listItem: { minHeight: 40, borderWidth: 1, borderRadius: 10, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  listText: { flex: 1, fontSize: 13 },
  listActions: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  newRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flexGrow: { flex: 1 },
  sideBtn: { width: 42, height: 42, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  imageFrame: { height: 220, borderWidth: 1, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  imagePreview: { width: '100%', height: '100%', resizeMode: 'cover' },
  placeholderWrap: { alignItems: 'center', gap: 8 },
  placeholderText: { fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.7 },
  sideButtons: { gap: 8, marginTop: 8 },
  smallActionBtn: { borderWidth: 1, height: 36, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  smallActionText: { fontSize: 12, fontWeight: '700' },
  metaRow: { borderTopWidth: 1, paddingTop: 10, marginTop: 2, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  metaKey: { fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.7 },
  metaVal: { flex: 1, textAlign: 'right', fontSize: 13, marginLeft: 10 },
  archiveBtn: { borderWidth: 1, height: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  archiveText: { fontSize: 12, fontWeight: '700' },
})
