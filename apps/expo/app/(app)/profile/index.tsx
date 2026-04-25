import { useEffect, useMemo, useState } from 'react'
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ScrollView,
  Image,
  StyleSheet,
  TextInput,
  Switch,
  Platform,
  useWindowDimensions,
  ActivityIndicator,
} from 'react-native'
import { router } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import { Ionicons } from '@expo/vector-icons'
import { signOut, updateProfile, uploadProfileAvatar, useAuth, useCampaigns, useMyCharacters } from '@runechronicle/api'
import { useTheme } from '@/hooks/useTheme'
import { SPACING } from '@/constants/designTokens'
import { generateProfileAvatarUrl } from '@/utils/avatar'

type ThemeKey = 'parchment' | 'arcane' | 'gothic' | 'heroic'

const ROLE_OPTIONS = ['Dungeon Master', 'Player', 'Observer'] as const
const TZ_OPTIONS = ['Asia/Manila (UTC+8)', 'UTC', 'EST (UTC-5)', 'PST (UTC-8)'] as const
const PROFILE_TABS = ['Overview', 'Edit Profile', 'Preferences', 'Security', 'Linked Accounts', 'Subscription'] as const
type ProfileTab = (typeof PROFILE_TABS)[number]
const DEFAULT_AVATAR_SEEDS = [
  'wizard', 'rogue', 'cleric', 'ranger', 'fighter', 'paladin', 'bard', 'warlock',
] as const

export default function ProfileScreen() {
  const { session, profile } = useAuth()
  const { theme, themeKey, setThemeKey, isDarkMode, setDarkMode } = useTheme()
  const { width } = useWindowDimensions()
  const isDesktop = Platform.OS === 'web' && width >= 1200
  const { data: campaigns = [] } = useCampaigns()
  const { data: myCharacters = [] } = useMyCharacters()
  const c = theme.colors, b = theme.borders
  const [isSaving, setIsSaving] = useState(false)
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false)
  const [activeTab, setActiveTab] = useState<ProfileTab>('Edit Profile')
  const [displayName, setDisplayName] = useState('')
  const [username, setUsername] = useState('')
  const [avatarUrl, setAvatarUrl] = useState('')
  const [favoriteRole, setFavoriteRole] = useState<(typeof ROLE_OPTIONS)[number]>('Dungeon Master')
  const [timeZone, setTimeZone] = useState<(typeof TZ_OPTIONS)[number]>('Asia/Manila (UTC+8)')
  const [bio, setBio] = useState('')
  const [autoSaveNotes, setAutoSaveNotes] = useState(true)
  const [diceAnimation, setDiceAnimation] = useState(true)
  const [defaultDiceSet, setDefaultDiceSet] = useState('D&D 5e')
  const [defaultCampaignView, setDefaultCampaignView] = useState('Grid')

  useEffect(() => {
    setDisplayName(profile?.display_name ?? '')
    setUsername(profile?.username ?? '')
    setAvatarUrl(profile?.avatar_url ?? '')
  }, [profile?.avatar_url, profile?.display_name, profile?.username])

  async function handleSignOut() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out', style: 'destructive',
        onPress: async () => {
          try { await signOut() }
          catch (err) { Alert.alert('Error', (err as Error).message) }
        },
      },
    ])
  }

  async function handleSaveProfile() {
    if (!session?.user?.id) return
    setIsSaving(true)
    try {
      const trimmedName = displayName.trim()
      const trimmedUsername = username.trim().toLowerCase().replace(/\s+/g, '_')
      await updateProfile(session.user.id, {
        display_name: trimmedName || null,
        username: trimmedUsername || null,
        avatar_url: avatarUrl.trim() || null,
      })
      Alert.alert('Saved', 'Your profile has been updated.')
    } catch (err) {
      Alert.alert('Unable to save profile', (err as Error).message)
    } finally {
      setIsSaving(false)
    }
  }

  const effectiveName = profile?.display_name ?? profile?.username ?? session?.user?.email ?? 'Adventurer'
  const email = session?.user?.email ?? ''
  const initials = effectiveName.slice(0, 2).toUpperCase()
  const effectiveAvatarUrl = avatarUrl.trim() || profile?.avatar_url || ''
  const hoursPlayed = useMemo(() => myCharacters.reduce((sum, ch) => sum + Math.max(ch.level * 6, 4), 0), [myCharacters])
  const defaultAvatarChoices = useMemo(() => {
    const primarySeed = displayName || username || email || 'adventurer'
    const seeds = [primarySeed, ...DEFAULT_AVATAR_SEEDS]
    return Array.from(new Set(seeds))
      .slice(0, 8)
      .map((seed) => ({ seed, url: generateProfileAvatarUrl(seed) }))
  }, [displayName, username, email])

  function cycleOption<T extends readonly string[]>(
    current: T[number],
    options: T,
    setValue: (value: T[number]) => void
  ) {
    const idx = options.findIndex((opt) => opt === current)
    const next = options[(idx + 1) % options.length]
    setValue(next)
  }

  const themeOptions: Array<{ key: ThemeKey; label: string; swatch: string }> = [
    { key: 'arcane', label: 'Arcane (Purple)', swatch: '#6b3bd6' },
    { key: 'heroic', label: 'Heroic (Blue)', swatch: '#3d6bd6' },
    { key: 'parchment', label: 'Parchment (Amber)', swatch: '#b9872f' },
    { key: 'gothic', label: 'Gothic (Red)', swatch: '#8a3b4a' },
  ]

  function handleExportData() {
    if (!session?.user?.id) return
    const payload = {
      exported_at: new Date().toISOString(),
      profile: {
        id: session.user.id,
        email,
        display_name: displayName || null,
        username: username || null,
        avatar_url: avatarUrl || null,
        theme_key: themeKey,
        dark_mode: isDarkMode,
      },
      campaigns: campaigns.map((cp) => ({
        id: cp.id,
        name: cp.name,
        status: cp.status,
        created_at: cp.created_at,
        updated_at: cp.updated_at,
      })),
      characters: myCharacters.map((ch) => ({
        id: ch.id,
        name: ch.name,
        type: ch.type,
        race: ch.race,
        class: ch.class,
        level: ch.level,
        campaign_id: ch.campaign_id,
        created_at: ch.created_at,
        updated_at: ch.updated_at,
      })),
    }

    if (Platform.OS === 'web') {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = `runechronicle-export-${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)
      Alert.alert('Export Ready', 'Your account export has been downloaded.')
      return
    }

    Alert.alert('Export on Mobile', 'Data export download is available on web for now.')
  }

  function handleGenerateAvatar() {
    const seed = displayName || username || email || 'adventurer'
    setAvatarUrl(generateProfileAvatarUrl(seed))
    Alert.alert('Avatar Generated', 'Generated a D&D-themed avatar. Press Save Changes to keep it.')
  }

  async function handlePickAvatar() {
    if (!session?.user?.id) return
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
    if (asset.fileSize && asset.fileSize > 2 * 1024 * 1024) {
      Alert.alert('Image too large', 'Please choose an image smaller than 2MB.')
      return
    }

    try {
      setIsUploadingAvatar(true)
      const uploadedUrl = await uploadProfileAvatar(
        session.user.id,
        asset.uri,
        asset.fileName ?? `avatar-${Date.now()}.jpg`
      )
      setAvatarUrl(uploadedUrl)
      await updateProfile(session.user.id, { avatar_url: uploadedUrl })
      Alert.alert('Avatar Updated', 'Your avatar was uploaded and saved.')
    } catch (err) {
      Alert.alert('Upload failed', (err as Error).message)
    } finally {
      setIsUploadingAvatar(false)
    }
  }

  async function handleSelectDefaultAvatar(url: string) {
    if (!session?.user?.id) return
    try {
      setAvatarUrl(url)
      await updateProfile(session.user.id, { avatar_url: url })
      Alert.alert('Avatar Updated', 'Default avatar selected and saved.')
    } catch (err) {
      Alert.alert('Unable to save avatar', (err as Error).message)
    }
  }

  if (!session) {
    return (
      <View style={[styles.centered, { backgroundColor: c.bg }]}>
        <ActivityIndicator color={c.primary} />
      </View>
    )
  }

  return (
    <View style={[styles.flex, { backgroundColor: c.bg }]}>
      <ScrollView style={styles.flex} contentContainerStyle={[styles.container, { paddingTop: isDesktop ? 22 : 14 }]} showsVerticalScrollIndicator={false}>
        <View style={styles.topRow}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.pageTitle, !isDesktop && styles.pageTitleMobile, { color: c.text, fontFamily: theme.fonts.heading.family }]}>My Profile</Text>
            <Text style={[styles.pageSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              Manage your account, preferences, and activity.
            </Text>
          </View>
          {isDesktop ? (
            <View style={styles.headerActions}>
              <TouchableOpacity
                style={[styles.iconBtn, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.md }]}
                onPress={() => router.push('/(app)/notes')}
              >
                <Ionicons name="notifications-outline" size={16} color={c.textMuted} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.joinBtn, { backgroundColor: c.primary, borderRadius: b.md }]}
                onPress={() => router.push('/(app)/campaigns')}
              >
                <Ionicons name="add" size={16} color="#fff" />
                <Text style={[styles.joinBtnText, { fontFamily: theme.fonts.btn.family }]}>Join Campaign</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </View>

        <View style={[styles.tabBar, !isDesktop && styles.tabBarMobile, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.md }]}>
          {PROFILE_TABS.map((tab) => {
            const active = tab === activeTab
            return (
              <TouchableOpacity key={tab} style={styles.tabBtn} onPress={() => setActiveTab(tab)}>
                <Text
                  style={[
                    styles.tabLabel,
                    !isDesktop && styles.tabLabelMobile,
                    {
                      color: active ? c.primary : c.textMuted,
                      borderBottomColor: active ? c.primary : 'transparent',
                      fontFamily: theme.fonts.body.family,
                    },
                  ]}
                >
                  {tab}
                </Text>
              </TouchableOpacity>
            )
          })}
        </View>
        {activeTab !== 'Edit Profile' ? (
          <View style={[styles.card, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
            <Text style={[styles.cardTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{activeTab}</Text>
            <Text style={[styles.cardSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
              This section is in progress for the free-tier release.
            </Text>
            <TouchableOpacity
              style={[styles.saveBtn, { backgroundColor: c.primary, borderRadius: b.md, alignSelf: 'flex-start' }]}
              onPress={() => setActiveTab('Edit Profile')}
            >
              <Text style={[styles.saveBtnText, { fontFamily: theme.fonts.btn.family }]}>Back to Edit Profile</Text>
            </TouchableOpacity>
          </View>
        ) : (
        <View style={[styles.mainGrid, !isDesktop && styles.mainGridStack]}>
          <View style={styles.mainLeft}>
            <View style={[styles.card, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
              <View style={styles.cardHead}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.cardTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Profile Information</Text>
                  <Text style={[styles.cardSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                    Update your personal information and how others see you.
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.saveBtn, { backgroundColor: c.primary, borderRadius: b.md }]}
                  onPress={handleSaveProfile}
                  disabled={isSaving}
                >
                  <Text style={[styles.saveBtnText, { fontFamily: theme.fonts.btn.family }]}>
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={[styles.profileFormRow, !isDesktop && styles.profileFormStack]}>
                <View style={[styles.avatarColumn, !isDesktop && styles.avatarColumnMobile]}>
                  <View style={[styles.avatarFrame, { borderColor: c.primary + '66', backgroundColor: c.primary + '15' }]}>
                    {effectiveAvatarUrl ? (
                      <Image source={{ uri: effectiveAvatarUrl }} style={styles.avatarImg} />
                    ) : (
                      <Text style={[styles.avatarInitial, { color: c.primary, fontFamily: theme.fonts.display.family }]}>{initials}</Text>
                    )}
                  </View>
                  <TouchableOpacity
                    style={[styles.ghostBtn, { borderColor: c.border, borderRadius: b.md }]}
                    onPress={handlePickAvatar}
                    disabled={isUploadingAvatar}
                  >
                    <Ionicons name="cloud-upload-outline" size={14} color={c.textMuted} />
                    <Text style={[styles.ghostBtnText, { color: c.text, fontFamily: theme.fonts.btn.family }]}>
                      {isUploadingAvatar ? 'Uploading...' : 'Upload Avatar'}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.ghostBtn, { borderColor: c.primary + '66', borderRadius: b.md }]}
                    onPress={handleGenerateAvatar}
                  >
                    <Ionicons name="sparkles-outline" size={14} color={c.primary} />
                    <Text style={[styles.ghostBtnText, { color: c.primary, fontFamily: theme.fonts.btn.family }]}>Generate D&D Avatar</Text>
                  </TouchableOpacity>
                  <Text style={[styles.smallNote, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>JPG, PNG or GIF. Max 2MB.</Text>
                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family, marginTop: 6 }]}>Default Avatars</Text>
                  <View style={styles.defaultAvatarGrid}>
                    {defaultAvatarChoices.map((choice) => {
                      const selected = choice.url === effectiveAvatarUrl
                      return (
                        <TouchableOpacity
                          key={choice.seed}
                          style={[
                            styles.defaultAvatarBtn,
                            {
                              borderColor: selected ? c.primary : c.border,
                              borderRadius: b.full,
                              backgroundColor: selected ? c.primary + '18' : c.bg,
                            },
                          ]}
                          onPress={() => handleSelectDefaultAvatar(choice.url)}
                        >
                          <Image source={{ uri: choice.url }} style={styles.defaultAvatarImg} />
                        </TouchableOpacity>
                      )
                    })}
                  </View>
                </View>

                <View style={styles.formColumn}>
                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Display Name</Text>
                  <TextInput
                    value={displayName}
                    onChangeText={setDisplayName}
                    placeholder="Enter display name"
                    placeholderTextColor={c.textFaint}
                    style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.bg, fontFamily: theme.fonts.body.family, borderRadius: b.md }]}
                  />

                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Username</Text>
                  <TextInput
                    value={username}
                    onChangeText={setUsername}
                    placeholder="username"
                    autoCapitalize="none"
                    autoCorrect={false}
                    placeholderTextColor={c.textFaint}
                    style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.bg, fontFamily: theme.fonts.body.family, borderRadius: b.md }]}
                  />

                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Email</Text>
                  <TextInput
                    editable={false}
                    value={email}
                    style={[styles.input, { color: c.textMuted, borderColor: c.border, backgroundColor: c.bg, fontFamily: theme.fonts.body.family, borderRadius: b.md }]}
                  />

                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Avatar URL</Text>
                  <TextInput
                    value={avatarUrl}
                    onChangeText={setAvatarUrl}
                    placeholder="https://example.com/avatar.jpg"
                    autoCapitalize="none"
                    autoCorrect={false}
                    placeholderTextColor={c.textFaint}
                    style={[styles.input, { color: c.text, borderColor: c.border, backgroundColor: c.bg, fontFamily: theme.fonts.body.family, borderRadius: b.md }]}
                  />

                  <View style={styles.splitInputs}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Favorite Role</Text>
                      <TouchableOpacity
                        style={[styles.pickerBtn, { borderColor: c.border, backgroundColor: c.bg, borderRadius: b.md }]}
                        onPress={() => cycleOption(favoriteRole, ROLE_OPTIONS, setFavoriteRole)}
                      >
                        <Text style={[styles.pickerText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{favoriteRole}</Text>
                        <Ionicons name="chevron-down" size={14} color={c.textMuted} />
                      </TouchableOpacity>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Time Zone</Text>
                      <TouchableOpacity
                        style={[styles.pickerBtn, { borderColor: c.border, backgroundColor: c.bg, borderRadius: b.md }]}
                        onPress={() => cycleOption(timeZone, TZ_OPTIONS, setTimeZone)}
                      >
                        <Text style={[styles.pickerText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{timeZone}</Text>
                        <Ionicons name="chevron-down" size={14} color={c.textMuted} />
                      </TouchableOpacity>
                    </View>
                  </View>

                  <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Bio</Text>
                  <TextInput
                    multiline
                    numberOfLines={4}
                    value={bio}
                    onChangeText={setBio}
                    placeholder="Write a short profile intro..."
                    placeholderTextColor={c.textFaint}
                    style={[styles.textarea, { color: c.text, borderColor: c.border, backgroundColor: c.bg, fontFamily: theme.fonts.body.family, borderRadius: b.md }]}
                  />
                  <Text style={[styles.counter, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>{bio.length} / 500</Text>
                </View>
              </View>
            </View>

            <View style={[styles.card, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
              <Text style={[styles.cardTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Public Profile Preview</Text>
              <Text style={[styles.cardSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>This is how other players will see your profile.</Text>
              <View style={[styles.previewCard, !isDesktop && styles.previewCardMobile, { borderColor: c.border, borderRadius: b.md }]}>
                <View style={[styles.previewAvatar, !isDesktop && styles.previewAvatarMobile, { borderColor: c.primary + '66', backgroundColor: c.primary + '15' }]}>
                  {effectiveAvatarUrl ? (
                    <Image source={{ uri: effectiveAvatarUrl }} style={styles.previewAvatarImage} />
                  ) : (
                    <Text style={[styles.avatarInitial, { color: c.primary, fontFamily: theme.fonts.display.family }]}>{initials}</Text>
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <View style={styles.previewNameRow}>
                    <Text style={[styles.previewName, !isDesktop && styles.previewNameMobile, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{displayName || effectiveName}</Text>
                    <View style={styles.onlineWrap}>
                      <View style={[styles.onlineDot, { backgroundColor: c.success }]} />
                      <Text style={[styles.onlineText, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Online</Text>
                    </View>
                  </View>
                  <Text style={[styles.previewBio, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>
                    {bio || 'No bio yet. Introduce your character-building style and campaign vibe here.'}
                  </Text>
                  <View style={[styles.metricsRow, !isDesktop && styles.metricsRowMobile]}>
                    <View style={[styles.metricChip, { borderColor: c.border, borderRadius: b.md }]}>
                      <Text style={[styles.metricNum, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{myCharacters.length}</Text>
                      <Text style={[styles.metricLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Characters</Text>
                    </View>
                    <View style={[styles.metricChip, { borderColor: c.border, borderRadius: b.md }]}>
                      <Text style={[styles.metricNum, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{campaigns.length}</Text>
                      <Text style={[styles.metricLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Campaigns</Text>
                    </View>
                    <View style={[styles.metricChip, { borderColor: c.border, borderRadius: b.md }]}>
                      <Text style={[styles.metricNum, { color: c.text, fontFamily: theme.fonts.heading.family }]}>{hoursPlayed}</Text>
                      <Text style={[styles.metricLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Hours Played</Text>
                    </View>
                  </View>
                </View>
              </View>
              <Text style={[styles.privacyText, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>
                Your email address is private and will never be shown publicly.
              </Text>
            </View>
          </View>

          <View style={[styles.rightRail, !isDesktop && styles.rightRailMobile]}>
            <View style={[styles.card, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
              <Text style={[styles.cardTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Appearance</Text>
              <Text style={[styles.cardSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Customize how the app looks.</Text>
              <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Theme</Text>
              <View style={[styles.themeGrid, !isDesktop && styles.themeGridMobile]}>
                {themeOptions.map((opt) => {
                  const selected = opt.key === themeKey
                  return (
                    <TouchableOpacity
                      key={opt.key}
                      style={[
                        styles.themeTile,
                        {
                          borderColor: selected ? c.primary : c.border,
                          borderRadius: b.md,
                          backgroundColor: selected ? c.primary + '12' : c.bg,
                        },
                      ]}
                      onPress={() => setThemeKey(opt.key)}
                    >
                      <View style={[styles.themeSwatch, { backgroundColor: opt.swatch, borderRadius: b.sm }]} />
                      <Text style={[styles.themeLabel, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>{opt.label}</Text>
                      {selected ? <Ionicons name="checkmark-circle" size={15} color={c.primary} /> : null}
                    </TouchableOpacity>
                  )
                })}
              </View>

              <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Mode</Text>
              <View style={[styles.modeRow, { borderColor: c.border, borderRadius: b.md }]}>
                <TouchableOpacity
                  style={[styles.modeBtn, isDarkMode && { backgroundColor: c.primary + '20' }]}
                  onPress={() => setDarkMode(true)}
                >
                  <Ionicons name="moon-outline" size={14} color={isDarkMode ? c.primary : c.textMuted} />
                  <Text style={[styles.modeText, { color: isDarkMode ? c.primary : c.textMuted, fontFamily: theme.fonts.body.family }]}>Dark</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modeBtn, !isDarkMode && { backgroundColor: c.primary + '20' }]}
                  onPress={() => setDarkMode(false)}
                >
                  <Ionicons name="sunny-outline" size={14} color={!isDarkMode ? c.primary : c.textMuted} />
                  <Text style={[styles.modeText, { color: !isDarkMode ? c.primary : c.textMuted, fontFamily: theme.fonts.body.family }]}>Light</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={[styles.card, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
              <Text style={[styles.cardTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Preferences</Text>
              <Text style={[styles.cardSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Set your default preferences.</Text>

              <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Default Dice Set</Text>
              <TouchableOpacity
                style={[styles.pickerBtn, { borderColor: c.border, backgroundColor: c.bg, borderRadius: b.md }]}
                onPress={() => setDefaultDiceSet((v) => (v === 'D&D 5e' ? 'Pathfinder' : 'D&D 5e'))}
              >
                <Text style={[styles.pickerText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{defaultDiceSet}</Text>
                <Ionicons name="chevron-down" size={14} color={c.textMuted} />
              </TouchableOpacity>

              <Text style={[styles.label, { color: c.textMuted, fontFamily: theme.fonts.caption.family }]}>Default Campaign View</Text>
              <TouchableOpacity
                style={[styles.pickerBtn, { borderColor: c.border, backgroundColor: c.bg, borderRadius: b.md }]}
                onPress={() => setDefaultCampaignView((v) => (v === 'Grid' ? 'List' : 'Grid'))}
              >
                <Text style={[styles.pickerText, { color: c.text, fontFamily: theme.fonts.body.family }]}>{defaultCampaignView}</Text>
                <Ionicons name="chevron-down" size={14} color={c.textMuted} />
              </TouchableOpacity>

              <View style={styles.switchRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.switchTitle, { color: c.text, fontFamily: theme.fonts.body.family }]}>Auto save notes</Text>
                  <Text style={[styles.switchHint, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>Automatically save my notes as I type.</Text>
                </View>
                <Switch value={autoSaveNotes} onValueChange={setAutoSaveNotes} trackColor={{ false: c.border, true: c.primary + '88' }} thumbColor={autoSaveNotes ? c.primary : c.textMuted} />
              </View>

              <View style={styles.switchRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.switchTitle, { color: c.text, fontFamily: theme.fonts.body.family }]}>Show 20-sided dice animation</Text>
                  <Text style={[styles.switchHint, { color: c.textFaint, fontFamily: theme.fonts.caption.family }]}>Display animation when rolling d20s.</Text>
                </View>
                <Switch value={diceAnimation} onValueChange={setDiceAnimation} trackColor={{ false: c.border, true: c.primary + '88' }} thumbColor={diceAnimation ? c.primary : c.textMuted} />
              </View>
            </View>

            <View style={[styles.card, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
              <View style={styles.subscriptionHead}>
                <Text style={[styles.cardTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Subscription</Text>
                <View style={[styles.comingSoonChip, { backgroundColor: c.primary + '22', borderRadius: b.full }]}>
                  <Text style={[styles.comingSoonText, { color: c.primary, fontFamily: theme.fonts.caption.family }]}>Coming Soon</Text>
                </View>
              </View>
              <Text style={[styles.cardSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Unlock powerful features and support development.</Text>
              <TouchableOpacity
                style={[styles.upgradeBtn, { borderColor: c.border, backgroundColor: c.bg, borderRadius: b.md }]}
                onPress={() => Alert.alert('Coming Soon', 'Pro subscription is not part of the free tier release.')}
              >
                <Ionicons name="pricetag-outline" size={14} color={c.textMuted} />
                <Text style={[styles.upgradeText, { color: c.textMuted, fontFamily: theme.fonts.btn.family }]}>Upgrade to Pro</Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.card, { borderColor: c.border, backgroundColor: c.surface, borderRadius: b.lg }]}>
              <Text style={[styles.cardTitle, { color: c.text, fontFamily: theme.fonts.heading.family }]}>Account Actions</Text>
              <Text style={[styles.cardSub, { color: c.textMuted, fontFamily: theme.fonts.body.family }]}>Manage your account and data.</Text>
              <View style={[styles.actionRow, !isDesktop && styles.actionRowMobile]}>
                <TouchableOpacity style={[styles.actionBtn, { borderColor: c.border, borderRadius: b.md }]} onPress={handleExportData}>
                  <Ionicons name="download-outline" size={14} color={c.textMuted} />
                  <Text style={[styles.actionText, { color: c.textMuted, fontFamily: theme.fonts.btn.family }]}>Export My Data</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtn, { borderColor: c.danger + '66', borderRadius: b.md }]}
                  onPress={handleSignOut}
                >
                  <Ionicons name="log-out-outline" size={14} color={c.danger} />
                  <Text style={[styles.actionText, { color: c.danger, fontFamily: theme.fonts.btn.family }]}>Sign Out</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
        )}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxxl, gap: SPACING.md },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  pageTitle: { fontSize: 48, fontWeight: '800' },
  pageTitleMobile: { fontSize: 34 },
  pageSub: { marginTop: 4, fontSize: 15 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  iconBtn: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  joinBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: SPACING.md, height: 42 },
  joinBtnText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  tabBar: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, paddingHorizontal: SPACING.sm, minHeight: 48 },
  tabBarMobile: { flexWrap: 'wrap', paddingVertical: 4 },
  tabBtn: { paddingHorizontal: 10, paddingVertical: 8 },
  tabLabel: { fontSize: 14, paddingBottom: 8, borderBottomWidth: 2 },
  tabLabelMobile: { fontSize: 12, paddingBottom: 4 },
  mainGrid: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  mainGridStack: { flexDirection: 'column' },
  mainLeft: { flex: 1, gap: SPACING.md },
  rightRail: { width: 430, gap: SPACING.md },
  rightRailMobile: { width: '100%' },
  card: { borderWidth: 1, padding: SPACING.md, gap: SPACING.sm },
  cardHead: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: SPACING.md },
  cardTitle: { fontSize: 40, fontWeight: '800' },
  cardSub: { fontSize: 14, lineHeight: 20 },
  saveBtn: { minWidth: 126, height: 38, alignItems: 'center', justifyContent: 'center', paddingHorizontal: SPACING.md },
  saveBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },
  profileFormRow: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md, marginTop: 4 },
  profileFormStack: { flexDirection: 'column' },
  avatarColumn: { width: 220, alignItems: 'center', gap: SPACING.sm },
  avatarColumnMobile: { width: '100%' },
  avatarFrame: { width: 152, height: 152, borderRadius: 76, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  avatarImg: { width: 140, height: 140, borderRadius: 70 },
  avatarInitial: { fontSize: 52, fontWeight: '800' },
  ghostBtn: { borderWidth: 1, height: 36, paddingHorizontal: SPACING.md, flexDirection: 'row', alignItems: 'center', gap: 6 },
  ghostBtnText: { fontSize: 12, fontWeight: '700' },
  smallNote: { fontSize: 11 },
  defaultAvatarGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, width: '100%' },
  defaultAvatarBtn: { width: 44, height: 44, borderWidth: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  defaultAvatarImg: { width: 40, height: 40, borderRadius: 20 },
  formColumn: { flex: 1 },
  label: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 6, marginTop: 4 },
  input: { borderWidth: 1, height: 42, paddingHorizontal: 12, fontSize: 14, marginBottom: 8 },
  splitInputs: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  pickerBtn: { borderWidth: 1, height: 42, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  pickerText: { fontSize: 14 },
  textarea: { borderWidth: 1, minHeight: 98, paddingHorizontal: 12, paddingVertical: 10, textAlignVertical: 'top', fontSize: 14 },
  counter: { fontSize: 11, marginTop: 5 },
  previewCard: { borderWidth: 1, flexDirection: 'row', gap: SPACING.md, padding: SPACING.md, marginTop: 4 },
  previewCardMobile: { flexDirection: 'column' },
  previewAvatar: { width: 106, height: 106, borderRadius: 53, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  previewAvatarMobile: { width: 82, height: 82, borderRadius: 41 },
  previewAvatarImage: { width: 94, height: 94, borderRadius: 47 },
  previewNameRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  previewName: { fontSize: 44, fontWeight: '800' },
  previewNameMobile: { fontSize: 32 },
  onlineWrap: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  onlineDot: { width: 8, height: 8, borderRadius: 4 },
  onlineText: { fontSize: 12 },
  previewBio: { fontSize: 14, lineHeight: 21, marginBottom: SPACING.sm },
  metricsRow: { flexDirection: 'row', gap: SPACING.sm },
  metricsRowMobile: { flexWrap: 'wrap' },
  metricChip: { borderWidth: 1, minWidth: 110, paddingHorizontal: 12, paddingVertical: 8 },
  metricNum: { fontSize: 30, fontWeight: '800' },
  metricLabel: { marginTop: 1, fontSize: 11 },
  privacyText: { fontSize: 11, marginTop: 6 },
  themeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm, marginBottom: 6 },
  themeGridMobile: { justifyContent: 'space-between' },
  themeTile: { borderWidth: 1, width: 90, padding: 8, alignItems: 'center', gap: 6 },
  themeSwatch: { width: 56, height: 34 },
  themeLabel: { fontSize: 11 },
  modeRow: { borderWidth: 1, flexDirection: 'row', overflow: 'hidden', marginBottom: 4 },
  modeBtn: { flex: 1, height: 38, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  modeText: { fontSize: 13, fontWeight: '600' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginTop: 6 },
  switchTitle: { fontSize: 14, fontWeight: '600' },
  switchHint: { fontSize: 11, marginTop: 2 },
  subscriptionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  comingSoonChip: { paddingHorizontal: 8, paddingVertical: 4 },
  comingSoonText: { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },
  upgradeBtn: { borderWidth: 1, height: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 4 },
  upgradeText: { fontSize: 12, fontWeight: '700' },
  actionRow: { flexDirection: 'row', gap: SPACING.sm },
  actionRowMobile: { flexDirection: 'column' },
  actionBtn: { flex: 1, borderWidth: 1, height: 40, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  actionText: { fontSize: 12, fontWeight: '700' },
})
