import { useState } from 'react'
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import {
  useCharacterItems,
  useAddCharacterItem,
  useRemoveCharacterItem,
  useUpdateCharacterItem,
} from '@runechronicle/api'
import type { CharacterItem } from '@runechronicle/types'

function ItemRow({
  item,
  onToggleEquipped,
  onDelete,
}: {
  item: CharacterItem
  onToggleEquipped: () => void
  onDelete: () => void
}) {
  return (
    <View className="bg-white/5 rounded-xl px-4 py-3 border border-parchment/10">
      <View className="flex-row items-start justify-between">
        <View className="flex-1 mr-3">
          <View className="flex-row items-center gap-2 mb-0.5">
            <Text className="text-parchment font-semibold text-sm flex-1" numberOfLines={1}>
              {item.name}
            </Text>
            <Text className="text-parchment/50 text-xs">x{item.quantity}</Text>
          </View>

          {item.description ? (
            <Text className="text-parchment/50 text-xs leading-relaxed mt-0.5" numberOfLines={2}>
              {item.description}
            </Text>
          ) : null}

          <View className="flex-row items-center gap-3 mt-2">
            {item.value ? (
              <View className="flex-row items-center gap-1">
                <Ionicons name="diamond-outline" size={10} color="#c9a84c" />
                <Text className="text-gold text-xs">{item.value}</Text>
              </View>
            ) : null}

            <TouchableOpacity
              className="flex-row items-center gap-1"
              onPress={onToggleEquipped}
              hitSlop={8}
            >
              <Ionicons
                name={item.is_equipped ? 'shield-checkmark' : 'shield-outline'}
                size={12}
                color={item.is_equipped ? '#10B981' : 'rgba(245,230,200,0.35)'}
              />
              <Text
                className="text-xs"
                style={{ color: item.is_equipped ? '#10B981' : 'rgba(245,230,200,0.35)' }}
              >
                {item.is_equipped ? 'Equipped' : 'Unequipped'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Delete */}
        <TouchableOpacity onPress={onDelete} hitSlop={8} className="mt-0.5">
          <Ionicons name="trash-outline" size={16} color="rgba(239,68,68,0.6)" />
        </TouchableOpacity>
      </View>
    </View>
  )
}

export default function CharacterItemsScreen() {
  const { id, charId } = useLocalSearchParams<{ id: string; charId: string }>()
  const { data: items, isLoading } = useCharacterItems(charId)
  const addItem = useAddCharacterItem()
  const removeItem = useRemoveCharacterItem()
  const updateItem = useUpdateCharacterItem()

  const [addingItem, setAddingItem] = useState(false)
  const [newName, setNewName] = useState('')
  const [newQuantity, setNewQuantity] = useState('1')
  const [newDescription, setNewDescription] = useState('')
  const [newValue, setNewValue] = useState('')

  function resetForm() {
    setNewName('')
    setNewQuantity('1')
    setNewDescription('')
    setNewValue('')
    setAddingItem(false)
  }

  async function handleAdd() {
    if (!newName.trim()) {
      Alert.alert('Validation', 'Item name is required.')
      return
    }

    const quantity = parseInt(newQuantity, 10)

    try {
      await addItem.mutateAsync({
        character_id: charId,
        name: newName.trim(),
        quantity: isNaN(quantity) || quantity < 1 ? 1 : quantity,
        description: newDescription.trim() || undefined,
        value: newValue.trim() || undefined,
        is_equipped: false,
      })
      resetForm()
    } catch (err) {
      Alert.alert('Error', (err as Error).message)
    }
  }

  function handleDelete(item: CharacterItem) {
    Alert.alert(
      'Remove Item',
      `Remove "${item.name}" from inventory?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            removeItem.mutate({ id: item.id, characterId: charId })
          },
        },
      ]
    )
  }

  function handleToggleEquipped(item: CharacterItem) {
    updateItem.mutate({
      id: item.id,
      characterId: charId,
      input: { is_equipped: !item.is_equipped },
    })
  }

  const equippedCount = (items ?? []).filter((i: CharacterItem) => i.is_equipped).length

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-[#0f0520]"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View className="px-5 pt-5 pb-4">
        <TouchableOpacity onPress={() => router.back()} className="mb-4">
          <Text className="text-gold text-sm">← Back</Text>
        </TouchableOpacity>
        <View className="flex-row items-baseline gap-2">
          <Text className="text-parchment text-2xl font-bold">Inventory</Text>
          {items && items.length > 0 && (
            <Text className="text-parchment/40 text-sm">
              {items.length} item{items.length !== 1 ? 's' : ''}
              {equippedCount > 0 ? `, ${equippedCount} equipped` : ''}
            </Text>
          )}
        </View>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator color="#c9a84c" />
        </View>
      ) : (
        <FlatList
          data={items ?? []}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20 }}
          ItemSeparatorComponent={() => <View className="h-3" />}
          renderItem={({ item }) => (
            <ItemRow
              item={item}
              onToggleEquipped={() => handleToggleEquipped(item)}
              onDelete={() => handleDelete(item)}
            />
          )}
          ListEmptyComponent={
            <View className="items-center justify-center py-16">
              <Ionicons name="bag-outline" size={56} color="rgba(245,230,200,0.15)" />
              <Text className="text-parchment text-lg font-bold mt-4 text-center">
                Empty Inventory
              </Text>
              <Text className="text-parchment/40 text-sm text-center mt-2">
                Add items below to start tracking this character's gear.
              </Text>
            </View>
          }
          ListFooterComponent={
            <View className="mt-4">
              {addingItem ? (
                <View className="bg-white/5 rounded-xl p-4 border border-parchment/10">
                  <Text className="text-parchment text-base font-bold mb-4">Add Item</Text>

                  <View className="mb-3">
                    <Text className="text-parchment/70 text-sm mb-1.5 font-medium">
                      Name <Text className="text-gold">*</Text>
                    </Text>
                    <TextInput
                      className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
                      value={newName}
                      onChangeText={setNewName}
                      placeholder="Item name"
                      placeholderTextColor="rgba(245,230,200,0.3)"
                      maxLength={100}
                      autoFocus
                    />
                  </View>

                  <View className="flex-row gap-3 mb-3">
                    <View className="flex-1">
                      <Text className="text-parchment/70 text-sm mb-1.5 font-medium">Qty</Text>
                      <TextInput
                        className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
                        value={newQuantity}
                        onChangeText={setNewQuantity}
                        keyboardType="numeric"
                        maxLength={4}
                      />
                    </View>
                    <View className="flex-1">
                      <Text className="text-parchment/70 text-sm mb-1.5 font-medium">Value</Text>
                      <TextInput
                        className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20"
                        value={newValue}
                        onChangeText={setNewValue}
                        placeholder="e.g. 50 gp"
                        placeholderTextColor="rgba(245,230,200,0.3)"
                        maxLength={40}
                      />
                    </View>
                  </View>

                  <View className="mb-4">
                    <Text className="text-parchment/70 text-sm mb-1.5 font-medium">Description</Text>
                    <TextInput
                      className="bg-white/10 text-parchment rounded-lg px-4 py-3 text-base border border-parchment/20 min-h-[80]"
                      value={newDescription}
                      onChangeText={setNewDescription}
                      placeholder="Optional description or notes"
                      placeholderTextColor="rgba(245,230,200,0.3)"
                      multiline
                      textAlignVertical="top"
                      maxLength={500}
                    />
                  </View>

                  <View className="flex-row gap-3">
                    <TouchableOpacity
                      className="flex-1 rounded-lg py-3 items-center border border-parchment/20"
                      onPress={resetForm}
                    >
                      <Text className="text-parchment/60 font-medium">Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      className={`flex-1 rounded-lg py-3 items-center ${
                        addItem.isPending ? 'bg-gold/40' : 'bg-gold'
                      }`}
                      onPress={handleAdd}
                      disabled={addItem.isPending}
                    >
                      {addItem.isPending ? (
                        <ActivityIndicator color="#0f0520" />
                      ) : (
                        <Text className="text-ink font-bold">Add Item</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity
                  className="rounded-xl py-4 items-center flex-row justify-center gap-2 border border-parchment/20"
                  style={{ backgroundColor: 'rgba(201,168,76,0.08)' }}
                  onPress={() => setAddingItem(true)}
                >
                  <Ionicons name="add-circle-outline" size={18} color="#c9a84c" />
                  <Text className="text-gold font-semibold">Add Item</Text>
                </TouchableOpacity>
              )}
            </View>
          }
        />
      )}
    </KeyboardAvoidingView>
  )
}
