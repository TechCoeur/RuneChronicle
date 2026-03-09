import { useState } from 'react'
import { View, Text, TouchableOpacity, Modal, FlatList } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { DND_CONDITIONS } from '@runechronicle/types'
import type { Combatant } from '@runechronicle/types'
import { HPTracker } from './HPTracker'
import { ConditionBadge } from './ConditionBadge'

interface Props {
  combatant: Combatant
  isActive: boolean
  onHpChange: (newHp: number) => void
  onToggleCondition: (condition: string) => void
  onRemove: () => void
}

export function CombatantRow({ combatant, isActive, onHpChange, onToggleCondition, onRemove }: Props) {
  const [showConditionPicker, setShowConditionPicker] = useState(false)

  return (
    <>
      <View
        className="bg-white/5 rounded-xl mb-2 overflow-hidden"
        style={{
          borderWidth: 1,
          borderColor: isActive ? 'rgba(201,168,76,0.6)' : 'rgba(245,230,200,0.1)',
        }}
      >
        {isActive ? (
          <View
            className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl"
            style={{ backgroundColor: '#c9a84c' }}
          />
        ) : null}

        <View className={`p-3 ${isActive ? 'pl-4' : ''}`}>
          {/* Top row: initiative, name/badge, ac, remove */}
          <View className="flex-row items-center gap-3 mb-2">
            <View className="items-center justify-center w-9">
              <Text className="text-gold font-bold text-lg leading-tight">
                {combatant.initiative}
              </Text>
              <Text className="text-parchment/30 text-xs leading-none">init</Text>
            </View>

            <View className="flex-1">
              <View className="flex-row items-center gap-2 flex-wrap">
                <Text className="text-parchment font-bold text-sm" numberOfLines={1}>
                  {combatant.name}
                </Text>
                <View
                  className="rounded-full px-1.5 py-0.5"
                  style={{
                    backgroundColor: combatant.is_player ? 'rgba(59,130,246,0.2)' : 'rgba(249,115,22,0.2)',
                    borderWidth: 1,
                    borderColor: combatant.is_player ? 'rgba(59,130,246,0.5)' : 'rgba(249,115,22,0.5)',
                  }}
                >
                  <Text
                    className="text-xs font-semibold"
                    style={{ color: combatant.is_player ? '#60a5fa' : '#fb923c' }}
                  >
                    {combatant.is_player ? 'PC' : 'Monster'}
                  </Text>
                </View>
              </View>
            </View>

            <View
              className="items-center justify-center rounded px-2 py-1"
              style={{ backgroundColor: 'rgba(245,230,200,0.08)', borderWidth: 1, borderColor: 'rgba(245,230,200,0.15)' }}
            >
              <Text className="text-parchment/70 text-xs font-semibold">AC</Text>
              <Text className="text-parchment font-bold text-sm leading-tight">{combatant.ac}</Text>
            </View>

            <TouchableOpacity
              onPress={onRemove}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <Ionicons name="trash-outline" size={16} color="rgba(239,68,68,0.5)" />
            </TouchableOpacity>
          </View>

          {/* HP tracker */}
          <View className="mb-2 ml-12">
            <HPTracker
              current={combatant.hp_current}
              max={combatant.hp_max}
              onHpChange={onHpChange}
              size="sm"
            />
          </View>

          {/* Conditions row */}
          {combatant.conditions.length > 0 ? (
            <View className="flex-row flex-wrap gap-1 mb-2 ml-12">
              {combatant.conditions.map((cond) => (
                <ConditionBadge
                  key={cond}
                  condition={cond}
                  onRemove={() => onToggleCondition(cond)}
                />
              ))}
            </View>
          ) : null}

          {/* Add condition button */}
          <TouchableOpacity
            className="flex-row items-center gap-1 ml-12 self-start"
            onPress={() => setShowConditionPicker(true)}
            hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
          >
            <Ionicons name="add-circle-outline" size={13} color="rgba(245,230,200,0.4)" />
            <Text className="text-parchment/40 text-xs">Add condition</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Condition picker modal */}
      <Modal
        visible={showConditionPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowConditionPicker(false)}
      >
        <TouchableOpacity
          className="flex-1 justify-center items-center"
          style={{ backgroundColor: 'rgba(0,0,0,0.7)' }}
          activeOpacity={1}
          onPress={() => setShowConditionPicker(false)}
        >
          <View
            className="w-64 rounded-xl overflow-hidden"
            style={{ backgroundColor: '#1a0a2e', borderWidth: 1, borderColor: 'rgba(245,230,200,0.15)' }}
          >
            <View className="px-4 py-3 border-b" style={{ borderColor: 'rgba(245,230,200,0.1)' }}>
              <Text className="text-parchment font-bold text-sm">Add Condition</Text>
            </View>
            <FlatList
              data={DND_CONDITIONS as unknown as string[]}
              keyExtractor={(item) => item}
              style={{ maxHeight: 320 }}
              renderItem={({ item }) => {
                const isActive = combatant.conditions.includes(item)
                return (
                  <TouchableOpacity
                    className="flex-row items-center justify-between px-4 py-2.5"
                    style={{ borderBottomWidth: 1, borderColor: 'rgba(245,230,200,0.06)' }}
                    onPress={() => {
                      onToggleCondition(item)
                      setShowConditionPicker(false)
                    }}
                  >
                    <Text className={`text-sm ${isActive ? 'text-gold font-semibold' : 'text-parchment/70'}`}>
                      {item}
                    </Text>
                    {isActive ? (
                      <Ionicons name="checkmark" size={14} color="#c9a84c" />
                    ) : null}
                  </TouchableOpacity>
                )
              }}
            />
          </View>
        </TouchableOpacity>
      </Modal>
    </>
  )
}
