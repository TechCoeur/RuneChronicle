-- ================================================================
-- RuneChronicle — Full Migration Script
-- Generated: Mon Mar  9 07:04:30 MPST 2026
-- Paste this in Supabase SQL Editor and click Run
-- ================================================================


-- ----------------------------------------------------------------
-- 001_extensions.sql
-- ----------------------------------------------------------------
-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";


-- ----------------------------------------------------------------
-- 002_profiles.sql
-- ----------------------------------------------------------------
-- ─── Profiles ──────────────────────────────────────────────────────────────────
-- Extends auth.users with display information

CREATE TABLE public.profiles (
  id          UUID        REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username    TEXT        UNIQUE,
  display_name TEXT,
  avatar_url  TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at  TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Username constraints: 3-30 chars, alphanumeric + underscore only
ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_username_length CHECK (
    username IS NULL OR (length(username) >= 3 AND length(username) <= 30)
  ),
  ADD CONSTRAINT profiles_username_format CHECK (
    username IS NULL OR username ~ '^[a-z0-9_]+$'
  );

-- ─── updated_at trigger ────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ─── Auto-create profile on sign-up ───────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, avatar_url)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      NEW.raw_user_meta_data->>'name',
      split_part(NEW.email, '@', 1)
    ),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ─── Row Level Security ───────────────────────────────────────────────────────

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Anyone can read any profile (needed for showing DM/member names)
CREATE POLICY "profiles_select_all"
  ON public.profiles FOR SELECT
  USING (true);

-- Users can only update their own profile
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);


-- ----------------------------------------------------------------
-- 003_campaigns.sql
-- ----------------------------------------------------------------
-- ─── Enums ────────────────────────────────────────────────────────────────────

CREATE TYPE public.campaign_status AS ENUM (
  'draft',
  'active',
  'paused',
  'ended',
  'archived'
);

CREATE TYPE public.member_role AS ENUM (
  'dungeon_master',
  'player',
  'observer'
);

-- ─── Campaigns table ──────────────────────────────────────────────────────────

CREATE TABLE public.campaigns (
  id                UUID            DEFAULT gen_random_uuid() PRIMARY KEY,
  name              TEXT            NOT NULL,
  description       TEXT,
  status            campaign_status DEFAULT 'draft' NOT NULL,
  created_by        UUID            REFERENCES public.profiles(id) ON DELETE SET NULL,
  dungeon_master_id UUID            REFERENCES public.profiles(id) ON DELETE SET NULL,
  started_at        TIMESTAMPTZ,
  ended_at          TIMESTAMPTZ,
  archived_at       TIMESTAMPTZ,
  settings          JSONB           DEFAULT '{}' NOT NULL,
  deleted_at        TIMESTAMPTZ,
  created_at        TIMESTAMPTZ     DEFAULT NOW() NOT NULL,
  updated_at        TIMESTAMPTZ     DEFAULT NOW() NOT NULL
);

ALTER TABLE public.campaigns
  ADD CONSTRAINT campaigns_name_length CHECK (length(name) >= 1 AND length(name) <= 100);

CREATE TRIGGER campaigns_updated_at
  BEFORE UPDATE ON public.campaigns
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX campaigns_created_by_idx     ON public.campaigns(created_by)        WHERE deleted_at IS NULL;
CREATE INDEX campaigns_status_idx         ON public.campaigns(status)             WHERE deleted_at IS NULL;
CREATE INDEX campaigns_dungeon_master_idx ON public.campaigns(dungeon_master_id);

-- Enable RLS — policies added in 006_functions.sql after all tables exist
ALTER TABLE public.campaigns ENABLE ROW LEVEL SECURITY;


-- ----------------------------------------------------------------
-- 004_campaign_members.sql
-- ----------------------------------------------------------------
-- ─── Member Status Enum ───────────────────────────────────────────────────────

CREATE TYPE public.member_status AS ENUM (
  'invited',
  'active',
  'removed'
);

-- ─── Campaign Members table ───────────────────────────────────────────────────

CREATE TABLE public.campaign_members (
  id          UUID          DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID          NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  user_id     UUID          NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  role        member_role   DEFAULT 'player' NOT NULL,
  status      member_status DEFAULT 'active' NOT NULL,
  invited_at  TIMESTAMPTZ,
  joined_at   TIMESTAMPTZ   DEFAULT NOW() NOT NULL,
  UNIQUE (campaign_id, user_id)
);

CREATE INDEX campaign_members_campaign_idx ON public.campaign_members(campaign_id, status);
CREATE INDEX campaign_members_user_idx     ON public.campaign_members(user_id, status);

-- Enable RLS — policies added in 006_functions.sql after all tables exist
ALTER TABLE public.campaign_members ENABLE ROW LEVEL SECURITY;


-- ----------------------------------------------------------------
-- 005_campaign_invitations.sql
-- ----------------------------------------------------------------
-- ─── Invitation Status Enum ───────────────────────────────────────────────────

CREATE TYPE public.invitation_status AS ENUM (
  'pending',
  'accepted',
  'declined',
  'expired'
);

-- ─── Campaign Invitations table ───────────────────────────────────────────────

CREATE TABLE public.campaign_invitations (
  id          UUID              DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID              NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  email       TEXT              NOT NULL,
  role        member_role       DEFAULT 'player' NOT NULL,
  status      invitation_status DEFAULT 'pending' NOT NULL,
  invited_by  UUID              REFERENCES public.profiles(id) ON DELETE SET NULL,
  token       UUID              DEFAULT gen_random_uuid() UNIQUE NOT NULL,
  created_at  TIMESTAMPTZ       DEFAULT NOW() NOT NULL,
  expires_at  TIMESTAMPTZ       DEFAULT (NOW() + INTERVAL '7 days') NOT NULL
);

ALTER TABLE public.campaign_invitations
  ADD CONSTRAINT campaign_invitations_email_format CHECK (email ~* '^[^@]+@[^@]+\.[^@]+$');

CREATE INDEX campaign_invitations_campaign_idx ON public.campaign_invitations(campaign_id, status);
CREATE INDEX campaign_invitations_email_idx    ON public.campaign_invitations(email, status);
CREATE INDEX campaign_invitations_token_idx    ON public.campaign_invitations(token);

-- Auto-expire function (no cross-table dependencies)
CREATE OR REPLACE FUNCTION public.expire_invitations()
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  UPDATE public.campaign_invitations
  SET status = 'expired'
  WHERE status = 'pending'
    AND expires_at < NOW();
END;
$$;

-- Enable RLS — policies added in 006_functions.sql after all tables exist
ALTER TABLE public.campaign_invitations ENABLE ROW LEVEL SECURITY;


-- ----------------------------------------------------------------
-- 006_functions.sql
-- ----------------------------------------------------------------
-- ─── Helper Functions ─────────────────────────────────────────────────────────
-- Created here (after all tables exist) to avoid forward-reference errors.

-- Is the current user an active member of a campaign?
CREATE OR REPLACE FUNCTION public.is_campaign_member(campaign_uuid UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.campaign_members
    WHERE campaign_id = campaign_uuid
      AND user_id = auth.uid()
      AND status = 'active'
  )
$$;

-- Is the current user the creator or dungeon master of a campaign?
CREATE OR REPLACE FUNCTION public.is_campaign_owner(campaign_uuid UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.campaigns
    WHERE id = campaign_uuid
      AND (created_by = auth.uid() OR dungeon_master_id = auth.uid())
  )
$$;

-- ─── RLS Policies: campaigns ──────────────────────────────────────────────────

CREATE POLICY "campaigns_select"
  ON public.campaigns FOR SELECT
  USING (
    deleted_at IS NULL
    AND (
      created_by = auth.uid()
      OR public.is_campaign_member(id)
    )
  );

CREATE POLICY "campaigns_insert"
  ON public.campaigns FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND created_by = auth.uid());

CREATE POLICY "campaigns_update"
  ON public.campaigns FOR UPDATE
  USING (public.is_campaign_owner(id))
  WITH CHECK (public.is_campaign_owner(id));

-- ─── RLS Policies: campaign_members ──────────────────────────────────────────

CREATE POLICY "campaign_members_select"
  ON public.campaign_members FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
    OR public.is_campaign_owner(campaign_id)
  );

CREATE POLICY "campaign_members_insert"
  ON public.campaign_members FOR INSERT
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign_members_update"
  ON public.campaign_members FOR UPDATE
  USING (public.is_campaign_owner(campaign_id))
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign_members_delete"
  ON public.campaign_members FOR DELETE
  USING (public.is_campaign_owner(campaign_id));

-- ─── RLS Policies: campaign_invitations ──────────────────────────────────────

CREATE POLICY "campaign_invitations_select_owner"
  ON public.campaign_invitations FOR SELECT
  USING (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign_invitations_select_by_token"
  ON public.campaign_invitations FOR SELECT
  USING (
    status = 'pending'
    AND expires_at > NOW()
  );

CREATE POLICY "campaign_invitations_insert"
  ON public.campaign_invitations FOR INSERT
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign_invitations_update"
  ON public.campaign_invitations FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
    OR auth.uid() IS NOT NULL
  );

-- ─── Accept Invitation ────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.accept_invitation(p_token UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_invitation  campaign_invitations%ROWTYPE;
  v_user_id     UUID := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('error', 'Not authenticated');
  END IF;

  SELECT * INTO v_invitation
  FROM campaign_invitations
  WHERE token = p_token
    AND status = 'pending'
    AND expires_at > NOW()
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'Invitation not found or expired');
  END IF;

  INSERT INTO campaign_members (campaign_id, user_id, role, status, invited_at, joined_at)
  VALUES (
    v_invitation.campaign_id,
    v_user_id,
    v_invitation.role,
    'active',
    v_invitation.created_at,
    NOW()
  )
  ON CONFLICT (campaign_id, user_id)
    DO UPDATE SET
      status = 'active',
      role = EXCLUDED.role,
      joined_at = NOW();

  UPDATE campaign_invitations
  SET status = 'accepted'
  WHERE id = v_invitation.id;

  RETURN jsonb_build_object(
    'campaign_id', v_invitation.campaign_id,
    'role', v_invitation.role
  );
END;
$$;

-- ─── Update Campaign Status (enforces state machine) ─────────────────────────

CREATE OR REPLACE FUNCTION public.update_campaign_status(
  p_campaign_id UUID,
  p_new_status  campaign_status
)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_current_status campaign_status;
BEGIN
  IF NOT is_campaign_owner(p_campaign_id) THEN
    RETURN jsonb_build_object('error', 'Permission denied');
  END IF;

  SELECT status INTO v_current_status
  FROM campaigns
  WHERE id = p_campaign_id AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'Campaign not found');
  END IF;

  IF NOT (
    (v_current_status = 'draft'   AND p_new_status = 'active')   OR
    (v_current_status = 'active'  AND p_new_status = 'paused')   OR
    (v_current_status = 'active'  AND p_new_status = 'ended')    OR
    (v_current_status = 'paused'  AND p_new_status = 'active')   OR
    (v_current_status = 'paused'  AND p_new_status = 'ended')    OR
    (v_current_status = 'ended'   AND p_new_status = 'archived')
  ) THEN
    RETURN jsonb_build_object(
      'error',
      format('Invalid transition: %s -> %s', v_current_status, p_new_status)
    );
  END IF;

  UPDATE campaigns
  SET
    status      = p_new_status,
    started_at  = CASE WHEN p_new_status = 'active'   AND started_at IS NULL THEN NOW() ELSE started_at  END,
    ended_at    = CASE WHEN p_new_status = 'ended'    THEN NOW() ELSE ended_at    END,
    archived_at = CASE WHEN p_new_status = 'archived' THEN NOW() ELSE archived_at END,
    updated_at  = NOW()
  WHERE id = p_campaign_id;

  RETURN jsonb_build_object('status', p_new_status);
END;
$$;


-- ----------------------------------------------------------------
-- 007_characters.sql
-- ----------------------------------------------------------------
-- =============================================================================
-- 007_characters.sql
-- Characters (PCs and NPCs), character inventory, and character relationships
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Characters
-- ---------------------------------------------------------------------------
CREATE TABLE public.characters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  type TEXT NOT NULL DEFAULT 'pc' CHECK (type IN ('pc', 'npc')),
  race TEXT,
  class TEXT,
  level INT DEFAULT 1 CHECK (level BETWEEN 1 AND 100),
  player_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  stats JSONB DEFAULT '{"str":10,"dex":10,"con":10,"int":10,"wis":10,"cha":10}',
  hp_max INT DEFAULT 1,
  hp_current INT DEFAULT 1,
  ac INT DEFAULT 10,
  speed INT DEFAULT 30,
  description TEXT,
  background TEXT,
  notes TEXT,
  image_url TEXT,
  is_alive BOOLEAN DEFAULT TRUE,
  is_revealed BOOLEAN DEFAULT TRUE,
  created_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

CREATE INDEX characters_campaign_idx ON public.characters(campaign_id, type) WHERE deleted_at IS NULL;
CREATE INDEX characters_player_idx ON public.characters(player_id) WHERE deleted_at IS NULL;

CREATE TRIGGER set_characters_updated_at
  BEFORE UPDATE ON public.characters
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.characters ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Character items (inventory)
-- ---------------------------------------------------------------------------
CREATE TABLE public.character_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id UUID NOT NULL REFERENCES public.characters(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  quantity INT DEFAULT 1 CHECK (quantity >= 0),
  description TEXT,
  weight DECIMAL,
  value TEXT,
  is_equipped BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX character_items_character_idx ON public.character_items(character_id);

ALTER TABLE public.character_items ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Character relationships
-- ---------------------------------------------------------------------------
CREATE TABLE public.character_relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id_a UUID NOT NULL REFERENCES public.characters(id) ON DELETE CASCADE,
  character_id_b UUID NOT NULL REFERENCES public.characters(id) ON DELETE CASCADE,
  relationship_type TEXT NOT NULL DEFAULT 'knows',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(character_id_a, character_id_b)
);

ALTER TABLE public.character_relationships ENABLE ROW LEVEL SECURITY;


-- ----------------------------------------------------------------
-- 008_sessions.sql
-- ----------------------------------------------------------------
-- =============================================================================
-- 008_sessions.sql
-- Campaign sessions (play logs)
-- =============================================================================

CREATE TABLE public.sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  session_number INT,
  title TEXT CHECK (char_length(title) <= 200),
  scheduled_at TIMESTAMPTZ,
  played_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'completed', 'cancelled')),
  summary TEXT,
  dm_notes TEXT,
  xp_awarded INT DEFAULT 0 CHECK (xp_awarded >= 0),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX sessions_campaign_idx ON public.sessions(campaign_id, status);
CREATE INDEX sessions_scheduled_idx ON public.sessions(campaign_id, scheduled_at);

CREATE TRIGGER set_sessions_updated_at
  BEFORE UPDATE ON public.sessions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;


-- ----------------------------------------------------------------
-- 009_notes.sql
-- ----------------------------------------------------------------
-- =============================================================================
-- 009_notes.sql
-- Campaign notes (linked optionally to a session)
-- =============================================================================

CREATE TABLE public.campaign_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.sessions(id) ON DELETE SET NULL,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  content TEXT,
  author_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  is_shared BOOLEAN DEFAULT FALSE,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX campaign_notes_campaign_idx ON public.campaign_notes(campaign_id);
CREATE INDEX campaign_notes_session_idx ON public.campaign_notes(session_id) WHERE session_id IS NOT NULL;

CREATE TRIGGER set_campaign_notes_updated_at
  BEFORE UPDATE ON public.campaign_notes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.campaign_notes ENABLE ROW LEVEL SECURITY;


-- ----------------------------------------------------------------
-- 010_world_building.sql
-- ----------------------------------------------------------------
-- =============================================================================
-- 010_world_building.sql
-- Locations, factions, faction memberships, and lore entries
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Locations
-- ---------------------------------------------------------------------------
CREATE TABLE public.locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  type TEXT DEFAULT 'place',
  description TEXT,
  notes TEXT,
  parent_location_id UUID REFERENCES public.locations(id) ON DELETE SET NULL,
  is_revealed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX locations_campaign_idx ON public.locations(campaign_id);
CREATE INDEX locations_parent_idx ON public.locations(parent_location_id) WHERE parent_location_id IS NOT NULL;

CREATE TRIGGER set_locations_updated_at
  BEFORE UPDATE ON public.locations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Factions
-- ---------------------------------------------------------------------------
CREATE TABLE public.factions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  description TEXT,
  alignment TEXT,
  notes TEXT,
  is_revealed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX factions_campaign_idx ON public.factions(campaign_id);

CREATE TRIGGER set_factions_updated_at
  BEFORE UPDATE ON public.factions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.factions ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Faction members (character <-> faction affiliations)
-- ---------------------------------------------------------------------------
CREATE TABLE public.faction_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id UUID NOT NULL REFERENCES public.characters(id) ON DELETE CASCADE,
  faction_id UUID NOT NULL REFERENCES public.factions(id) ON DELETE CASCADE,
  rank TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(character_id, faction_id)
);

ALTER TABLE public.faction_members ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Lore entries
-- ---------------------------------------------------------------------------
CREATE TABLE public.lore_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  content TEXT,
  category TEXT DEFAULT 'general',
  is_revealed BOOLEAN DEFAULT FALSE,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX lore_entries_campaign_idx ON public.lore_entries(campaign_id);

CREATE TRIGGER set_lore_entries_updated_at
  BEFORE UPDATE ON public.lore_entries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.lore_entries ENABLE ROW LEVEL SECURITY;


-- ----------------------------------------------------------------
-- 011_quests_timeline.sql
-- ----------------------------------------------------------------
-- =============================================================================
-- 011_quests_timeline.sql
-- Quests, story arcs, and timeline events
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Quests
-- ---------------------------------------------------------------------------
CREATE TABLE public.quests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  title TEXT NOT NULL CHECK (char_length(title) BETWEEN 1 AND 200),
  description TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'failed', 'hidden')),
  quest_giver TEXT,
  reward TEXT,
  notes TEXT,
  is_main_story BOOLEAN DEFAULT FALSE,
  is_revealed BOOLEAN DEFAULT TRUE,
  related_session_id UUID REFERENCES public.sessions(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX quests_campaign_idx ON public.quests(campaign_id, status);

CREATE TRIGGER set_quests_updated_at
  BEFORE UPDATE ON public.quests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.quests ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Story arcs
-- ---------------------------------------------------------------------------
CREATE TABLE public.story_arcs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.story_arcs ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Timeline events
-- ---------------------------------------------------------------------------
CREATE TABLE public.timeline_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.sessions(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  in_game_date TEXT,
  event_type TEXT NOT NULL DEFAULT 'custom' CHECK (event_type IN ('session', 'battle', 'story', 'custom')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX timeline_events_campaign_idx ON public.timeline_events(campaign_id, created_at);

ALTER TABLE public.timeline_events ENABLE ROW LEVEL SECURITY;


-- ----------------------------------------------------------------
-- 012_maps.sql
-- ----------------------------------------------------------------
-- =============================================================================
-- 012_maps.sql
-- Maps and map pins
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Maps
-- ---------------------------------------------------------------------------
CREATE TABLE public.maps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  type TEXT NOT NULL DEFAULT 'world' CHECK (type IN ('world', 'regional', 'dungeon')),
  image_url TEXT,
  natural_width INT,
  natural_height INT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX maps_campaign_idx ON public.maps(campaign_id);

CREATE TRIGGER set_maps_updated_at
  BEFORE UPDATE ON public.maps
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.maps ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Map pins
-- ---------------------------------------------------------------------------
CREATE TABLE public.map_pins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  map_id UUID NOT NULL REFERENCES public.maps(id) ON DELETE CASCADE,
  x_pct DECIMAL NOT NULL CHECK (x_pct BETWEEN 0 AND 100),
  y_pct DECIMAL NOT NULL CHECK (y_pct BETWEEN 0 AND 100),
  label TEXT NOT NULL,
  description TEXT,
  pin_type TEXT DEFAULT 'location',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX map_pins_map_idx ON public.map_pins(map_id);

ALTER TABLE public.map_pins ENABLE ROW LEVEL SECURITY;


-- ----------------------------------------------------------------
-- 013_combat.sql
-- ----------------------------------------------------------------
-- =============================================================================
-- 013_combat.sql
-- Encounters and combatants (initiative tracker)
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Encounters
-- ---------------------------------------------------------------------------
CREATE TABLE public.encounters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.sessions(id) ON DELETE SET NULL,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'active', 'completed')),
  round INT DEFAULT 0 CHECK (round >= 0),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX encounters_campaign_idx ON public.encounters(campaign_id, status);

CREATE TRIGGER set_encounters_updated_at
  BEFORE UPDATE ON public.encounters
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.encounters ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Combatants
-- ---------------------------------------------------------------------------
CREATE TABLE public.combatants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  encounter_id UUID NOT NULL REFERENCES public.encounters(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  initiative INT DEFAULT 0,
  hp_max INT DEFAULT 1,
  hp_current INT DEFAULT 1,
  ac INT DEFAULT 10,
  conditions TEXT[] DEFAULT '{}',
  is_player BOOLEAN DEFAULT FALSE,
  character_id UUID REFERENCES public.characters(id) ON DELETE SET NULL,
  sort_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX combatants_encounter_idx ON public.combatants(encounter_id, sort_order);

ALTER TABLE public.combatants ENABLE ROW LEVEL SECURITY;


-- ----------------------------------------------------------------
-- 014_rls.sql
-- ----------------------------------------------------------------
-- =============================================================================
-- 014_rls.sql
-- Row-Level Security policies for all tables introduced in 007-013.
--
-- Convention:
--   owner  = is_campaign_owner(campaign_id)  -> full CRUD
--   member = is_campaign_member(campaign_id)  -> SELECT only
--
-- For child tables that carry no direct campaign_id the campaign is resolved
-- through a sub-select on the parent table.
--
-- Helper functions used:
--   public.is_campaign_member(campaign_uuid UUID) RETURNS BOOLEAN
--   public.is_campaign_owner(campaign_uuid UUID)  RETURNS BOOLEAN
-- =============================================================================

-- =============================================================================
-- CHARACTERS
-- =============================================================================

-- Owners can insert characters into their campaigns.
CREATE POLICY "campaign owners can insert characters"
  ON public.characters
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Owners can view all characters (including unrevealed NPCs).
CREATE POLICY "campaign owners can select characters"
  ON public.characters
  FOR SELECT
  USING (
    deleted_at IS NULL
    AND public.is_campaign_owner(campaign_id)
  )
;

-- Members can view characters that are revealed (or their own PC).
CREATE POLICY "campaign members can select revealed characters"
  ON public.characters
  FOR SELECT
  USING (
    deleted_at IS NULL
    AND public.is_campaign_member(campaign_id)
    AND (
      is_revealed = TRUE
      OR player_id = auth.uid()
    )
  )
;

-- Owners can update any character in their campaigns.
CREATE POLICY "campaign owners can update characters"
  ON public.characters
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Players can update their own PC.
CREATE POLICY "players can update own character"
  ON public.characters
  FOR UPDATE
  USING (
    player_id = auth.uid()
    AND public.is_campaign_member(campaign_id)
    AND type = 'pc'
  )
  WITH CHECK (
    player_id = auth.uid()
    AND public.is_campaign_member(campaign_id)
    AND type = 'pc'
  )
;

-- Owners can delete characters.
CREATE POLICY "campaign owners can delete characters"
  ON public.characters
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- CHARACTER ITEMS
-- The campaign_id is resolved via the parent character.
-- =============================================================================

-- Owners can insert items for any character in their campaign.
CREATE POLICY "campaign owners can insert character items"
  ON public.character_items
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
;

-- Players can insert items for their own PC.
CREATE POLICY "players can insert own character items"
  ON public.character_items
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND c.player_id = auth.uid()
        AND public.is_campaign_member(c.campaign_id)
    )
  )
;

-- Owners can view all items for characters in their campaign.
CREATE POLICY "campaign owners can select character items"
  ON public.character_items
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
;

-- Members can view items for revealed characters (or their own PC).
CREATE POLICY "campaign members can select character items"
  ON public.character_items
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND public.is_campaign_member(c.campaign_id)
        AND (
          c.is_revealed = TRUE
          OR c.player_id = auth.uid()
        )
    )
  )
;

-- Owners can update any character items.
CREATE POLICY "campaign owners can update character items"
  ON public.character_items
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
;

-- Players can update items on their own PC.
CREATE POLICY "players can update own character items"
  ON public.character_items
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND c.player_id = auth.uid()
        AND public.is_campaign_member(c.campaign_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND c.player_id = auth.uid()
        AND public.is_campaign_member(c.campaign_id)
    )
  )
;

-- Owners can delete any character items.
CREATE POLICY "campaign owners can delete character items"
  ON public.character_items
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
;

-- Players can delete items on their own PC.
CREATE POLICY "players can delete own character items"
  ON public.character_items
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND c.player_id = auth.uid()
        AND public.is_campaign_member(c.campaign_id)
    )
  )
;

-- =============================================================================
-- CHARACTER RELATIONSHIPS
-- Campaign is resolved via either endpoint character.
-- =============================================================================

-- Owners can insert relationships between characters in their campaign.
CREATE POLICY "campaign owners can insert character relationships"
  ON public.character_relationships
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id_a
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
;

-- Owners can view all relationships.
CREATE POLICY "campaign owners can select character relationships"
  ON public.character_relationships
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id_a
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
;

-- Members can view relationships where both characters are revealed (or own PC).
CREATE POLICY "campaign members can select character relationships"
  ON public.character_relationships
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.characters ca
      JOIN public.characters cb ON cb.id = character_id_b
      WHERE ca.id = character_id_a
        AND public.is_campaign_member(ca.campaign_id)
        AND (ca.is_revealed = TRUE OR ca.player_id = auth.uid())
        AND (cb.is_revealed = TRUE OR cb.player_id = auth.uid())
    )
  )
;

-- Owners can update relationships in their campaign.
CREATE POLICY "campaign owners can update character relationships"
  ON public.character_relationships
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id_a
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id_a
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
;

-- Owners can delete relationships in their campaign.
CREATE POLICY "campaign owners can delete character relationships"
  ON public.character_relationships
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id_a
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
;

-- =============================================================================
-- SESSIONS
-- =============================================================================

CREATE POLICY "campaign owners can insert sessions"
  ON public.sessions
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Owners can view all sessions (including dm_notes).
CREATE POLICY "campaign owners can select sessions"
  ON public.sessions
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can view all sessions (dm_notes column filtering is app-layer concern).
CREATE POLICY "campaign members can select sessions"
  ON public.sessions
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
  )
;

CREATE POLICY "campaign owners can update sessions"
  ON public.sessions
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can delete sessions"
  ON public.sessions
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- CAMPAIGN NOTES
-- =============================================================================

-- Owners can insert notes.
CREATE POLICY "campaign owners can insert campaign notes"
  ON public.campaign_notes
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can insert their own notes.
CREATE POLICY "campaign members can insert own campaign notes"
  ON public.campaign_notes
  FOR INSERT
  WITH CHECK (
    public.is_campaign_member(campaign_id)
    AND author_id = auth.uid()
  )
;

-- Owners can view all notes.
CREATE POLICY "campaign owners can select campaign notes"
  ON public.campaign_notes
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can view shared notes or their own notes.
CREATE POLICY "campaign members can select campaign notes"
  ON public.campaign_notes
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
    AND (
      is_shared = TRUE
      OR author_id = auth.uid()
    )
  )
;

-- Owners can update any note.
CREATE POLICY "campaign owners can update campaign notes"
  ON public.campaign_notes
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Authors can update their own notes.
CREATE POLICY "authors can update own campaign notes"
  ON public.campaign_notes
  FOR UPDATE
  USING (
    author_id = auth.uid()
    AND public.is_campaign_member(campaign_id)
  )
  WITH CHECK (
    author_id = auth.uid()
    AND public.is_campaign_member(campaign_id)
  )
;

-- Owners can delete any note.
CREATE POLICY "campaign owners can delete campaign notes"
  ON public.campaign_notes
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Authors can delete their own notes.
CREATE POLICY "authors can delete own campaign notes"
  ON public.campaign_notes
  FOR DELETE
  USING (
    author_id = auth.uid()
    AND public.is_campaign_member(campaign_id)
  )
;

-- =============================================================================
-- LOCATIONS
-- =============================================================================

CREATE POLICY "campaign owners can insert locations"
  ON public.locations
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Owners can view all locations (including unrevealed).
CREATE POLICY "campaign owners can select locations"
  ON public.locations
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can only see revealed locations.
CREATE POLICY "campaign members can select revealed locations"
  ON public.locations
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
    AND is_revealed = TRUE
  )
;

CREATE POLICY "campaign owners can update locations"
  ON public.locations
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can delete locations"
  ON public.locations
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- FACTIONS
-- =============================================================================

CREATE POLICY "campaign owners can insert factions"
  ON public.factions
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Owners can view all factions (including unrevealed).
CREATE POLICY "campaign owners can select factions"
  ON public.factions
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can only see revealed factions.
CREATE POLICY "campaign members can select revealed factions"
  ON public.factions
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
    AND is_revealed = TRUE
  )
;

CREATE POLICY "campaign owners can update factions"
  ON public.factions
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can delete factions"
  ON public.factions
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- FACTION MEMBERS
-- Campaign is resolved via the parent faction.
-- =============================================================================

CREATE POLICY "campaign owners can insert faction members"
  ON public.faction_members
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.factions f
      WHERE f.id = faction_id
        AND public.is_campaign_owner(f.campaign_id)
    )
  )
;

-- Owners can view all faction memberships.
CREATE POLICY "campaign owners can select faction members"
  ON public.faction_members
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.factions f
      WHERE f.id = faction_id
        AND public.is_campaign_owner(f.campaign_id)
    )
  )
;

-- Members see faction memberships only when both faction and character are revealed.
CREATE POLICY "campaign members can select faction members"
  ON public.faction_members
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.factions f
      JOIN public.characters c ON c.id = character_id
      WHERE f.id = faction_id
        AND public.is_campaign_member(f.campaign_id)
        AND f.is_revealed = TRUE
        AND (c.is_revealed = TRUE OR c.player_id = auth.uid())
    )
  )
;

CREATE POLICY "campaign owners can update faction members"
  ON public.faction_members
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.factions f
      WHERE f.id = faction_id
        AND public.is_campaign_owner(f.campaign_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.factions f
      WHERE f.id = faction_id
        AND public.is_campaign_owner(f.campaign_id)
    )
  )
;

CREATE POLICY "campaign owners can delete faction members"
  ON public.faction_members
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.factions f
      WHERE f.id = faction_id
        AND public.is_campaign_owner(f.campaign_id)
    )
  )
;

-- =============================================================================
-- LORE ENTRIES
-- =============================================================================

CREATE POLICY "campaign owners can insert lore entries"
  ON public.lore_entries
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Owners can view all lore (including unrevealed).
CREATE POLICY "campaign owners can select lore entries"
  ON public.lore_entries
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can only see revealed lore.
CREATE POLICY "campaign members can select revealed lore entries"
  ON public.lore_entries
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
    AND is_revealed = TRUE
  )
;

CREATE POLICY "campaign owners can update lore entries"
  ON public.lore_entries
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can delete lore entries"
  ON public.lore_entries
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- QUESTS
-- =============================================================================

CREATE POLICY "campaign owners can insert quests"
  ON public.quests
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Owners can view all quests (including hidden ones).
CREATE POLICY "campaign owners can select quests"
  ON public.quests
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can see quests that are revealed and not hidden.
CREATE POLICY "campaign members can select visible quests"
  ON public.quests
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
    AND status != 'hidden'
    AND is_revealed = TRUE
  )
;

CREATE POLICY "campaign owners can update quests"
  ON public.quests
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can delete quests"
  ON public.quests
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- STORY ARCS
-- =============================================================================

CREATE POLICY "campaign owners can insert story arcs"
  ON public.story_arcs
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can select story arcs"
  ON public.story_arcs
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can view all story arcs.
CREATE POLICY "campaign members can select story arcs"
  ON public.story_arcs
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
  )
;

CREATE POLICY "campaign owners can update story arcs"
  ON public.story_arcs
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can delete story arcs"
  ON public.story_arcs
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- TIMELINE EVENTS
-- =============================================================================

CREATE POLICY "campaign owners can insert timeline events"
  ON public.timeline_events
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can select timeline events"
  ON public.timeline_events
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can view all timeline events.
CREATE POLICY "campaign members can select timeline events"
  ON public.timeline_events
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
  )
;

CREATE POLICY "campaign owners can update timeline events"
  ON public.timeline_events
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can delete timeline events"
  ON public.timeline_events
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- MAPS
-- =============================================================================

CREATE POLICY "campaign owners can insert maps"
  ON public.maps
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can select maps"
  ON public.maps
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can view all maps.
CREATE POLICY "campaign members can select maps"
  ON public.maps
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
  )
;

CREATE POLICY "campaign owners can update maps"
  ON public.maps
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can delete maps"
  ON public.maps
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- MAP PINS
-- Campaign is resolved via the parent map.
-- =============================================================================

CREATE POLICY "campaign owners can insert map pins"
  ON public.map_pins
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.maps m
      WHERE m.id = map_id
        AND public.is_campaign_owner(m.campaign_id)
    )
  )
;

-- Owners can view all pins.
CREATE POLICY "campaign owners can select map pins"
  ON public.map_pins
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.maps m
      WHERE m.id = map_id
        AND public.is_campaign_owner(m.campaign_id)
    )
  )
;

-- Members can view pins on maps they can see.
CREATE POLICY "campaign members can select map pins"
  ON public.map_pins
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.maps m
      WHERE m.id = map_id
        AND public.is_campaign_member(m.campaign_id)
    )
  )
;

CREATE POLICY "campaign owners can update map pins"
  ON public.map_pins
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.maps m
      WHERE m.id = map_id
        AND public.is_campaign_owner(m.campaign_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.maps m
      WHERE m.id = map_id
        AND public.is_campaign_owner(m.campaign_id)
    )
  )
;

CREATE POLICY "campaign owners can delete map pins"
  ON public.map_pins
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.maps m
      WHERE m.id = map_id
        AND public.is_campaign_owner(m.campaign_id)
    )
  )
;

-- =============================================================================
-- ENCOUNTERS
-- =============================================================================

CREATE POLICY "campaign owners can insert encounters"
  ON public.encounters
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Owners can view all encounters.
CREATE POLICY "campaign owners can select encounters"
  ON public.encounters
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can view encounters (they participate in combat).
CREATE POLICY "campaign members can select encounters"
  ON public.encounters
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
  )
;

CREATE POLICY "campaign owners can update encounters"
  ON public.encounters
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can delete encounters"
  ON public.encounters
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- COMBATANTS
-- Campaign is resolved via the parent encounter.
-- =============================================================================

CREATE POLICY "campaign owners can insert combatants"
  ON public.combatants
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.encounters e
      WHERE e.id = encounter_id
        AND public.is_campaign_owner(e.campaign_id)
    )
  )
;

-- Owners can view all combatants.
CREATE POLICY "campaign owners can select combatants"
  ON public.combatants
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.encounters e
      WHERE e.id = encounter_id
        AND public.is_campaign_owner(e.campaign_id)
    )
  )
;

-- Members can view combatants in encounters they can see.
CREATE POLICY "campaign members can select combatants"
  ON public.combatants
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.encounters e
      WHERE e.id = encounter_id
        AND public.is_campaign_member(e.campaign_id)
    )
  )
;

CREATE POLICY "campaign owners can update combatants"
  ON public.combatants
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.encounters e
      WHERE e.id = encounter_id
        AND public.is_campaign_owner(e.campaign_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.encounters e
      WHERE e.id = encounter_id
        AND public.is_campaign_owner(e.campaign_id)
    )
  )
;

CREATE POLICY "campaign owners can delete combatants"
  ON public.combatants
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.encounters e
      WHERE e.id = encounter_id
        AND public.is_campaign_owner(e.campaign_id)
    )
  )
;


