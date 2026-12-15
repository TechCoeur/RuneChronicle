import { useRef, useState } from 'react'
import {
  View,
  Text,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Image,
  Switch,
} from 'react-native'
import { router } from 'expo-router'
import * as ImagePicker from 'expo-image-picker'
import {
  useCreateCampaign,
  useUpdateCampaign,
  useUploadCampaignImage,
} from '@runechronicle/api'
import { useTheme } from '@/hooks/useTheme'
import {
  WorkspacePage,
  PageHeading,
  Surface,
  ActionButton,
  workspaceStyles,
} from '@/components/workspace/WorkspaceUI'

export default function NewCampaignScreen() {
  const { theme } = useTheme()
  const c = theme.colors
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [isPublicJoin, setIsPublicJoin] = useState(false)
  const [imageUri, setImageUri] = useState<string | null>(null)
  const [imageFilename, setImageFilename] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  // A failed cover upload can be retried without creating another campaign.
  const createdId = useRef<string | null>(null)
  const submittingRef = useRef(false)
  const createCampaign = useCreateCampaign()
  const updateCampaign = useUpdateCampaign()
  const uploadImage = useUploadCampaignImage()
  async function pickImage() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!permission.granted) {
      Alert.alert(
        'Permission required',
        'Please allow access to your photo library.',
      )
      return
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.85,
    })
    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri)
      setImageFilename(
        result.assets[0].fileName ?? `campaign-${Date.now()}.jpg`,
      )
    }
  }
  async function handleCreate() {
    if (submittingRef.current || !name.trim()) return
    submittingRef.current = true
    setSubmitting(true)
    setError('')
    try {
      if (!createdId.current) {
        const campaign = await createCampaign.mutateAsync({
          name: name.trim(),
          description: description.trim() || undefined,
          settings: { join_mode: isPublicJoin ? 'public' : 'private' },
        })
        createdId.current = campaign.id
      } else {
        await updateCampaign.mutateAsync({
          id: createdId.current,
          input: {
            name: name.trim(),
            description: description.trim() || undefined,
            settings: { join_mode: isPublicJoin ? 'public' : 'private' },
          },
        })
      }
      if (imageUri && imageFilename) {
        const imageUrl = await uploadImage.mutateAsync({
          campaignId: createdId.current,
          uri: imageUri,
          filename: imageFilename,
        })
        await updateCampaign.mutateAsync({
          id: createdId.current,
          input: { image_url: imageUrl },
        })
      }
      router.replace(`/(app)/campaigns/${createdId.current}`)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }
  const field = [
    workspaceStyles.field,
    { color: c.text, borderColor: c.border, backgroundColor: c.bg },
  ]
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: c.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <WorkspacePage>
        <View
          style={{ maxWidth: 760, width: '100%', gap: 24, alignSelf: 'center' }}
        >
          <View style={{ alignSelf: 'flex-start' }}>
            <ActionButton
              label="Back to campaigns"
              icon="arrow-back"
              variant="quiet"
              onPress={() => router.replace('/(app)/campaigns')}
            />
          </View>
          <PageHeading
            eyebrow="The beginning of a story"
            title="New Campaign"
            description="Name your world. You can invite your party and plan the first session next."
          />
          <Surface>
            <View style={{ gap: 9 }}>
              <Text style={{ color: c.text, fontWeight: '600', fontSize: 14 }}>
                Campaign name <Text style={{ color: c.accent }}>*</Text>
              </Text>
              <TextInput
                accessibilityLabel="Campaign name"
                value={name}
                onChangeText={setName}
                maxLength={100}
                placeholder="The Lost Mines of Phandelver"
                placeholderTextColor={c.textFaint}
                style={field}
                editable={!submitting}
              />
            </View>
            <View style={{ gap: 9 }}>
              <Text style={{ color: c.text, fontWeight: '600', fontSize: 14 }}>
                Description{' '}
                <Text style={{ color: c.textFaint, fontWeight: '400' }}>
                  (optional)
                </Text>
              </Text>
              <TextInput
                accessibilityLabel="Campaign description"
                value={description}
                onChangeText={setDescription}
                multiline
                textAlignVertical="top"
                maxLength={500}
                placeholder="What kind of adventure awaits your party?"
                placeholderTextColor={c.textFaint}
                style={[field, { minHeight: 112 }]}
                editable={!submitting}
              />
              <Text
                style={{ color: c.textFaint, fontSize: 11, textAlign: 'right' }}
              >
                {description.length}/500
              </Text>
            </View>
            <View style={{ gap: 12 }}>
              <Text style={{ color: c.text, fontWeight: '600', fontSize: 14 }}>
                Campaign cover{' '}
                <Text style={{ color: c.textFaint, fontWeight: '400' }}>
                  (optional)
                </Text>
              </Text>
              {imageUri && (
                <Image
                  source={{ uri: imageUri }}
                  style={{ height: 180, width: '100%', borderRadius: 10 }}
                  resizeMode="cover"
                />
              )}
              <View style={{ flexDirection: 'row', gap: 12, flexWrap: 'wrap' }}>
                <ActionButton
                  label={imageUri ? 'Change cover' : 'Choose a cover image'}
                  icon="image-outline"
                  variant="secondary"
                  disabled={submitting}
                  onPress={() => void pickImage()}
                />
                {imageUri && (
                  <ActionButton
                    label="Remove cover"
                    variant="quiet"
                    disabled={submitting}
                    onPress={() => {
                      setImageUri(null)
                      setImageFilename(null)
                    }}
                  />
                )}
              </View>
            </View>
          </Surface>
          <Surface>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}
            >
              <View style={{ flex: 1, gap: 6 }}>
                <Text
                  style={{ color: c.text, fontWeight: '600', fontSize: 14 }}
                >
                  Let players join with a public link
                </Text>
                <Text
                  style={{ color: c.textMuted, fontSize: 13, lineHeight: 21 }}
                >
                  {isPublicJoin
                    ? 'Anyone with your campaign URL or QR code can join as a Player.'
                    : 'Your campaign is invite only. You decide who joins your party.'}
                </Text>
              </View>
              <Switch
                accessibilityLabel="Public join mode"
                value={isPublicJoin}
                onValueChange={setIsPublicJoin}
                disabled={submitting}
                trackColor={{ false: c.border, true: c.primary }}
                thumbColor={c.textInverse}
              />
            </View>
          </Surface>
          {!!error && (
            <Surface>
              <Text
                accessibilityRole="alert"
                style={{ color: c.danger, fontSize: 14 }}
              >
                {createdId.current
                  ? `Your campaign was saved, but the final step failed: ${error}`
                  : error}
              </Text>
              {createdId.current && (
                <ActionButton
                  label="Open saved campaign"
                  variant="secondary"
                  onPress={() =>
                    router.replace(`/(app)/campaigns/${createdId.current}`)
                  }
                />
              )}
            </Surface>
          )}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              gap: 12,
            }}
          >
            <ActionButton
              label="Cancel"
              variant="quiet"
              disabled={submitting}
              onPress={() => router.replace('/(app)/campaigns')}
            />
            <ActionButton
              label={createdId.current ? 'Finish setup' : 'Create Campaign'}
              icon="arrow-forward"
              disabled={!name.trim()}
              busy={submitting}
              onPress={() => void handleCreate()}
            />
          </View>
        </View>
      </WorkspacePage>
    </KeyboardAvoidingView>
  )
}
