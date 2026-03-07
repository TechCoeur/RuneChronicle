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
} from './campaigns'

// Members
export {
  getCampaignMembers,
  inviteUser,
  removeMember,
  updateMemberRole,
  getPendingInvitations,
  acceptInvitation,
  declineInvitation,
  cancelInvitation,
} from './members'

// Profiles
export { getProfile, updateProfile, searchProfiles } from './profiles'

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
  campaignKeys,
} from './hooks/useCampaigns'

export {
  useCampaignMembers,
  usePendingInvitations,
  useInviteUser,
  useRemoveMember,
  useUpdateMemberRole,
  useCancelInvitation,
  memberKeys,
} from './hooks/useMembers'
