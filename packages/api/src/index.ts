// Client
export { supabase } from './client'

// Auth
export {
  signInWithGoogle,
  signInWithFacebook,
  signInWithMagicLink,
  verifyOtp,
  signOut,
  getSession,
  onAuthStateChange,
} from './auth'

// Campaigns
export {
  getCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  updateCampaignStatus,
  deleteCampaign,
  uploadCampaignImage,
} from './campaigns'

// Members
export {
  getCampaignMembers,
  inviteUser,
  removeMember,
  updateMemberRole,
  getPendingInvitations,
  getMyInvitations,
  acceptInvitation,
  declineInvitation,
  cancelInvitation,
  joinPublicCampaign,
} from './members'

// Profiles
export { getProfile, updateProfile, searchProfiles, uploadProfileAvatar } from './profiles'

// Characters
export {
  getMyCharacters,
  getCharacters,
  getCharacter,
  createCharacter,
  updateCharacter,
  deleteCharacter,
  uploadCharacterImage,
  assignCharacterToCampaignMember,
  getCampaignMemberCharacters,
  addCharacterToMember,
  removeCharacterFromMember,
  getCharacterItems,
  addCharacterItem,
  updateCharacterItem,
  removeCharacterItem,
  getCharacterRelationships,
  addCharacterRelationship,
  removeCharacterRelationship,
} from './characters'

// Sessions
export { getSessions, getSession as getCampaignSession, createSession, updateSession, deleteSession } from './sessions'

// Notes
export { getNotes, getNote, createNote, updateNote, deleteNote } from './notes'

// World Building
export {
  getLocations, createLocation, updateLocation, deleteLocation,
  uploadLocationImage,
  getFactions, createFaction, updateFaction, deleteFaction,
  uploadFactionImage,
  getFactionMembers, addFactionMember, removeFactionMember,
  getLoreEntries, createLoreEntry, updateLoreEntry, deleteLoreEntry,
} from './world'

// Quests & Timeline
export {
  getQuests, getQuest, createQuest, updateQuest, deleteQuest,
  getStoryArcs, createStoryArc, updateStoryArc,
  getTimeline, createTimelineEvent, deleteTimelineEvent,
} from './quests'

// Maps
export {
  getMaps, getMap, createMap, updateMap, deleteMap, uploadMapImage,
  getMapPins, addMapPin, updateMapPin, removeMapPin,
} from './maps'

// Combat
export {
  getEncounters, getEncounter, createEncounter, updateEncounter, deleteEncounter, nextRound,
  getCombatants, addCombatant, updateCombatant, removeCombatant, updateHP, toggleCondition, reorderCombatants,
} from './combat'

// Reference (Open5e)
export { searchSpells, getSpell, searchMonsters, getMonster, searchMagicItems, getMagicItem } from './reference'

// Character Spells
export { getCharacterSpells, addCharacterSpell, toggleSpellPrepared, deleteCharacterSpell } from './character_spells'

// Hooks
export { useAuth } from './hooks/useAuth'
export type { AuthState } from './hooks/useAuth'

export {
  useCampaigns,
  useCampaign,
  useCreateCampaign,
  useUpdateCampaign,
  useUpdateCampaignStatus,
  useDeleteCampaign,
  useUploadCampaignImage,
  campaignKeys,
} from './hooks/useCampaigns'

export {
  useCampaignMembers,
  usePendingInvitations,
  useMyInvitations,
  useInviteUser,
  useRemoveMember,
  useUpdateMemberRole,
  useAcceptInvitation,
  useDeclineInvitation,
  useCancelInvitation,
  useJoinPublicCampaign,
  memberKeys,
} from './hooks/useMembers'

export {
  useMyCharacters,
  useAssignCharacter,
  useMemberCharacters,
  useAddMemberCharacter,
  useRemoveMemberCharacter,
  useCharacters,
  useCharacter,
  useCreateCharacter,
  useUpdateCharacter,
  useDeleteCharacter,
  useUploadCharacterImage,
  useCharacterItems,
  useAddCharacterItem,
  useUpdateCharacterItem,
  useRemoveCharacterItem,
  useCharacterRelationships,
  useAddCharacterRelationship,
  useRemoveCharacterRelationship,
  characterKeys,
  memberCharacterKeys,
} from './hooks/useCharacters'

export {
  useSessions,
  useSession,
  useCreateSession,
  useUpdateSession,
  useDeleteSession,
  sessionKeys,
} from './hooks/useSessions'

export {
  useNotes,
  useNote,
  useCreateNote,
  useUpdateNote,
  useDeleteNote,
  noteKeys,
} from './hooks/useNotes'

export {
  useLocations,
  useCreateLocation,
  useUpdateLocation,
  useDeleteLocation,
  useUploadLocationImage,
  useFactions,
  useCreateFaction,
  useUpdateFaction,
  useDeleteFaction,
  useUploadFactionImage,
  useFactionMembers,
  useAddFactionMember,
  useRemoveFactionMember,
  useLoreEntries,
  useCreateLoreEntry,
  useUpdateLoreEntry,
  useDeleteLoreEntry,
  worldKeys,
} from './hooks/useWorld'

export {
  useQuests,
  useQuest,
  useCreateQuest,
  useUpdateQuest,
  useDeleteQuest,
  useStoryArcs,
  useCreateStoryArc,
  useUpdateStoryArc,
  useTimeline,
  useCreateTimelineEvent,
  useDeleteTimelineEvent,
  questKeys,
} from './hooks/useQuests'

export {
  useMaps,
  useMap,
  useCreateMap,
  useUpdateMap,
  useDeleteMap,
  useUploadMapImage,
  useMapPins,
  useAddMapPin,
  useUpdateMapPin,
  useRemoveMapPin,
  mapKeys,
} from './hooks/useMaps'

export {
  useEncounters,
  useEncounter,
  useCreateEncounter,
  useUpdateEncounter,
  useDeleteEncounter,
  useNextRound,
  useCombatants,
  useAddCombatant,
  useUpdateCombatant,
  useRemoveCombatant,
  useUpdateHP,
  useToggleCondition,
  useReorderCombatants,
  combatKeys,
} from './hooks/useCombat'

export {
  useSpells,
  useSpell,
  useMonsters,
  useMonster,
  useMagicItems,
  useMagicItem,
  referenceKeys,
} from './hooks/useReference'

export {
  useCharacterSpells,
  useAddCharacterSpell,
  useToggleSpellPrepared,
  useDeleteCharacterSpell,
  spellKeys,
} from './hooks/useSpells'
