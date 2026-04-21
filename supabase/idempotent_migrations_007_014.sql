-- =============================================================================
-- IDEMPOTENT MIGRATIONS 007-014
-- Safe to run multiple times regardless of partial previous application.
-- Uses:
--   CREATE TABLE IF NOT EXISTS
--   CREATE INDEX IF NOT EXISTS
--   Trigger creation wrapped in exception handler (no IF NOT EXISTS in PG)
--   DROP POLICY IF EXISTS + CREATE POLICY for every policy
--   ALTER TABLE ... ENABLE ROW LEVEL SECURITY (idempotent in PG)
-- =============================================================================

-- =============================================================================
-- 007 — CHARACTERS
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.characters (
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

CREATE INDEX IF NOT EXISTS characters_campaign_idx ON public.characters(campaign_id, type) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS characters_player_idx   ON public.characters(player_id)          WHERE deleted_at IS NULL;

DO $$ BEGIN
  CREATE TRIGGER set_characters_updated_at
    BEFORE UPDATE ON public.characters
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE public.characters ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Character items (inventory)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.character_items (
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

CREATE INDEX IF NOT EXISTS character_items_character_idx ON public.character_items(character_id);

ALTER TABLE public.character_items ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Character relationships
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.character_relationships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id_a UUID NOT NULL REFERENCES public.characters(id) ON DELETE CASCADE,
  character_id_b UUID NOT NULL REFERENCES public.characters(id) ON DELETE CASCADE,
  relationship_type TEXT NOT NULL DEFAULT 'knows',
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(character_id_a, character_id_b)
);

ALTER TABLE public.character_relationships ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- 008 — SESSIONS
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.sessions (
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

CREATE INDEX IF NOT EXISTS sessions_campaign_idx   ON public.sessions(campaign_id, status);
CREATE INDEX IF NOT EXISTS sessions_scheduled_idx  ON public.sessions(campaign_id, scheduled_at);

DO $$ BEGIN
  CREATE TRIGGER set_sessions_updated_at
    BEFORE UPDATE ON public.sessions
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- 009 — CAMPAIGN NOTES
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.campaign_notes (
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

CREATE INDEX IF NOT EXISTS campaign_notes_campaign_idx ON public.campaign_notes(campaign_id);
CREATE INDEX IF NOT EXISTS campaign_notes_session_idx  ON public.campaign_notes(session_id) WHERE session_id IS NOT NULL;

DO $$ BEGIN
  CREATE TRIGGER set_campaign_notes_updated_at
    BEFORE UPDATE ON public.campaign_notes
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE public.campaign_notes ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- 010 — WORLD BUILDING
-- =============================================================================

-- Locations
CREATE TABLE IF NOT EXISTS public.locations (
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

CREATE INDEX IF NOT EXISTS locations_campaign_idx ON public.locations(campaign_id);
CREATE INDEX IF NOT EXISTS locations_parent_idx   ON public.locations(parent_location_id) WHERE parent_location_id IS NOT NULL;

DO $$ BEGIN
  CREATE TRIGGER set_locations_updated_at
    BEFORE UPDATE ON public.locations
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;

-- Factions
CREATE TABLE IF NOT EXISTS public.factions (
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

CREATE INDEX IF NOT EXISTS factions_campaign_idx ON public.factions(campaign_id);

DO $$ BEGIN
  CREATE TRIGGER set_factions_updated_at
    BEFORE UPDATE ON public.factions
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE public.factions ENABLE ROW LEVEL SECURITY;

-- Faction members
CREATE TABLE IF NOT EXISTS public.faction_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  character_id UUID NOT NULL REFERENCES public.characters(id) ON DELETE CASCADE,
  faction_id UUID NOT NULL REFERENCES public.factions(id) ON DELETE CASCADE,
  rank TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(character_id, faction_id)
);

ALTER TABLE public.faction_members ENABLE ROW LEVEL SECURITY;

-- Lore entries
CREATE TABLE IF NOT EXISTS public.lore_entries (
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

CREATE INDEX IF NOT EXISTS lore_entries_campaign_idx ON public.lore_entries(campaign_id);

DO $$ BEGIN
  CREATE TRIGGER set_lore_entries_updated_at
    BEFORE UPDATE ON public.lore_entries
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE public.lore_entries ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- 011 — QUESTS & TIMELINE
-- =============================================================================

-- Quests
CREATE TABLE IF NOT EXISTS public.quests (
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

CREATE INDEX IF NOT EXISTS quests_campaign_idx ON public.quests(campaign_id, status);

DO $$ BEGIN
  CREATE TRIGGER set_quests_updated_at
    BEFORE UPDATE ON public.quests
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE public.quests ENABLE ROW LEVEL SECURITY;

-- Story arcs
CREATE TABLE IF NOT EXISTS public.story_arcs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.story_arcs ENABLE ROW LEVEL SECURITY;

-- Timeline events
CREATE TABLE IF NOT EXISTS public.timeline_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  session_id UUID REFERENCES public.sessions(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  in_game_date TEXT,
  event_type TEXT NOT NULL DEFAULT 'custom' CHECK (event_type IN ('session', 'battle', 'story', 'custom')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS timeline_events_campaign_idx ON public.timeline_events(campaign_id, created_at);

ALTER TABLE public.timeline_events ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- 012 — MAPS
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.maps (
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

CREATE INDEX IF NOT EXISTS maps_campaign_idx ON public.maps(campaign_id);

DO $$ BEGIN
  CREATE TRIGGER set_maps_updated_at
    BEFORE UPDATE ON public.maps
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE public.maps ENABLE ROW LEVEL SECURITY;

-- Map pins
CREATE TABLE IF NOT EXISTS public.map_pins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  map_id UUID NOT NULL REFERENCES public.maps(id) ON DELETE CASCADE,
  x_pct DECIMAL NOT NULL CHECK (x_pct BETWEEN 0 AND 100),
  y_pct DECIMAL NOT NULL CHECK (y_pct BETWEEN 0 AND 100),
  label TEXT NOT NULL,
  description TEXT,
  pin_type TEXT DEFAULT 'location',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS map_pins_map_idx ON public.map_pins(map_id);

ALTER TABLE public.map_pins ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- 013 — COMBAT
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.encounters (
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

CREATE INDEX IF NOT EXISTS encounters_campaign_idx ON public.encounters(campaign_id, status);

DO $$ BEGIN
  CREATE TRIGGER set_encounters_updated_at
    BEFORE UPDATE ON public.encounters
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE public.encounters ENABLE ROW LEVEL SECURITY;

-- Combatants
CREATE TABLE IF NOT EXISTS public.combatants (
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

CREATE INDEX IF NOT EXISTS combatants_encounter_idx ON public.combatants(encounter_id, sort_order);

ALTER TABLE public.combatants ENABLE ROW LEVEL SECURITY;

-- =============================================================================
-- 014 — RLS POLICIES
-- Every policy is dropped first (IF EXISTS) then re-created cleanly.
-- =============================================================================

-- -----------------------------------------------------------------------
-- CHARACTERS
-- -----------------------------------------------------------------------
DROP POLICY IF EXISTS "campaign owners can insert characters"            ON public.characters;
DROP POLICY IF EXISTS "campaign owners can select characters"            ON public.characters;
DROP POLICY IF EXISTS "campaign members can select revealed characters"  ON public.characters;
DROP POLICY IF EXISTS "campaign owners can update characters"            ON public.characters;
DROP POLICY IF EXISTS "players can update own character"                 ON public.characters;
DROP POLICY IF EXISTS "campaign owners can delete characters"            ON public.characters;

CREATE POLICY "campaign owners can insert characters"
  ON public.characters FOR INSERT
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign owners can select characters"
  ON public.characters FOR SELECT
  USING (deleted_at IS NULL AND public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign members can select revealed characters"
  ON public.characters FOR SELECT
  USING (
    deleted_at IS NULL
    AND public.is_campaign_member(campaign_id)
    AND (is_revealed = TRUE OR player_id = auth.uid())
  );

CREATE POLICY "campaign owners can update characters"
  ON public.characters FOR UPDATE
  USING (public.is_campaign_owner(campaign_id))
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "players can update own character"
  ON public.characters FOR UPDATE
  USING (player_id = auth.uid() AND public.is_campaign_member(campaign_id) AND type = 'pc')
  WITH CHECK (player_id = auth.uid() AND public.is_campaign_member(campaign_id) AND type = 'pc');

CREATE POLICY "campaign owners can delete characters"
  ON public.characters FOR DELETE
  USING (public.is_campaign_owner(campaign_id));

-- -----------------------------------------------------------------------
-- CHARACTER ITEMS
-- -----------------------------------------------------------------------
DROP POLICY IF EXISTS "campaign owners can insert character items"   ON public.character_items;
DROP POLICY IF EXISTS "players can insert own character items"       ON public.character_items;
DROP POLICY IF EXISTS "campaign owners can select character items"   ON public.character_items;
DROP POLICY IF EXISTS "campaign members can select character items"  ON public.character_items;
DROP POLICY IF EXISTS "campaign owners can update character items"   ON public.character_items;
DROP POLICY IF EXISTS "players can update own character items"       ON public.character_items;
DROP POLICY IF EXISTS "campaign owners can delete character items"   ON public.character_items;
DROP POLICY IF EXISTS "players can delete own character items"       ON public.character_items;

CREATE POLICY "campaign owners can insert character items"
  ON public.character_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id AND public.is_campaign_owner(c.campaign_id)
    )
  );

CREATE POLICY "players can insert own character items"
  ON public.character_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND c.player_id = auth.uid()
        AND public.is_campaign_member(c.campaign_id)
    )
  );

CREATE POLICY "campaign owners can select character items"
  ON public.character_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id AND public.is_campaign_owner(c.campaign_id)
    )
  );

CREATE POLICY "campaign members can select character items"
  ON public.character_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND public.is_campaign_member(c.campaign_id)
        AND (c.is_revealed = TRUE OR c.player_id = auth.uid())
    )
  );

CREATE POLICY "campaign owners can update character items"
  ON public.character_items FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id AND public.is_campaign_owner(c.campaign_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id AND public.is_campaign_owner(c.campaign_id)
    )
  );

CREATE POLICY "players can update own character items"
  ON public.character_items FOR UPDATE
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
  );

CREATE POLICY "campaign owners can delete character items"
  ON public.character_items FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id AND public.is_campaign_owner(c.campaign_id)
    )
  );

CREATE POLICY "players can delete own character items"
  ON public.character_items FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND c.player_id = auth.uid()
        AND public.is_campaign_member(c.campaign_id)
    )
  );

-- -----------------------------------------------------------------------
-- CHARACTER RELATIONSHIPS
-- -----------------------------------------------------------------------
DROP POLICY IF EXISTS "campaign owners can insert character relationships"  ON public.character_relationships;
DROP POLICY IF EXISTS "campaign owners can select character relationships"  ON public.character_relationships;
DROP POLICY IF EXISTS "campaign members can select character relationships" ON public.character_relationships;
DROP POLICY IF EXISTS "campaign owners can update character relationships"  ON public.character_relationships;
DROP POLICY IF EXISTS "campaign owners can delete character relationships"  ON public.character_relationships;

CREATE POLICY "campaign owners can insert character relationships"
  ON public.character_relationships FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id_a AND public.is_campaign_owner(c.campaign_id)
    )
  );

CREATE POLICY "campaign owners can select character relationships"
  ON public.character_relationships FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id_a AND public.is_campaign_owner(c.campaign_id)
    )
  );

CREATE POLICY "campaign members can select character relationships"
  ON public.character_relationships FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.characters ca
      JOIN public.characters cb ON cb.id = character_id_b
      WHERE ca.id = character_id_a
        AND public.is_campaign_member(ca.campaign_id)
        AND (ca.is_revealed = TRUE OR ca.player_id = auth.uid())
        AND (cb.is_revealed = TRUE OR cb.player_id = auth.uid())
    )
  );

CREATE POLICY "campaign owners can update character relationships"
  ON public.character_relationships FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id_a AND public.is_campaign_owner(c.campaign_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id_a AND public.is_campaign_owner(c.campaign_id)
    )
  );

CREATE POLICY "campaign owners can delete character relationships"
  ON public.character_relationships FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id_a AND public.is_campaign_owner(c.campaign_id)
    )
  );

-- -----------------------------------------------------------------------
-- SESSIONS
-- -----------------------------------------------------------------------
DROP POLICY IF EXISTS "campaign owners can insert sessions"  ON public.sessions;
DROP POLICY IF EXISTS "campaign owners can select sessions"  ON public.sessions;
DROP POLICY IF EXISTS "campaign members can select sessions" ON public.sessions;
DROP POLICY IF EXISTS "campaign owners can update sessions"  ON public.sessions;
DROP POLICY IF EXISTS "campaign owners can delete sessions"  ON public.sessions;

CREATE POLICY "campaign owners can insert sessions"
  ON public.sessions FOR INSERT
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign owners can select sessions"
  ON public.sessions FOR SELECT
  USING (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign members can select sessions"
  ON public.sessions FOR SELECT
  USING (public.is_campaign_member(campaign_id));

CREATE POLICY "campaign owners can update sessions"
  ON public.sessions FOR UPDATE
  USING (public.is_campaign_owner(campaign_id))
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign owners can delete sessions"
  ON public.sessions FOR DELETE
  USING (public.is_campaign_owner(campaign_id));

-- -----------------------------------------------------------------------
-- CAMPAIGN NOTES
-- -----------------------------------------------------------------------
DROP POLICY IF EXISTS "campaign owners can insert campaign notes"        ON public.campaign_notes;
DROP POLICY IF EXISTS "campaign members can insert own campaign notes"   ON public.campaign_notes;
DROP POLICY IF EXISTS "campaign owners can select campaign notes"        ON public.campaign_notes;
DROP POLICY IF EXISTS "campaign members can select campaign notes"       ON public.campaign_notes;
DROP POLICY IF EXISTS "campaign owners can update campaign notes"        ON public.campaign_notes;
DROP POLICY IF EXISTS "authors can update own campaign notes"            ON public.campaign_notes;
DROP POLICY IF EXISTS "campaign owners can delete campaign notes"        ON public.campaign_notes;
DROP POLICY IF EXISTS "authors can delete own campaign notes"            ON public.campaign_notes;

CREATE POLICY "campaign owners can insert campaign notes"
  ON public.campaign_notes FOR INSERT
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign members can insert own campaign notes"
  ON public.campaign_notes FOR INSERT
  WITH CHECK (public.is_campaign_member(campaign_id) AND author_id = auth.uid());

CREATE POLICY "campaign owners can select campaign notes"
  ON public.campaign_notes FOR SELECT
  USING (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign members can select campaign notes"
  ON public.campaign_notes FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
    AND (is_shared = TRUE OR author_id = auth.uid())
  );

CREATE POLICY "campaign owners can update campaign notes"
  ON public.campaign_notes FOR UPDATE
  USING (public.is_campaign_owner(campaign_id))
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "authors can update own campaign notes"
  ON public.campaign_notes FOR UPDATE
  USING (author_id = auth.uid() AND public.is_campaign_member(campaign_id))
  WITH CHECK (author_id = auth.uid() AND public.is_campaign_member(campaign_id));

CREATE POLICY "campaign owners can delete campaign notes"
  ON public.campaign_notes FOR DELETE
  USING (public.is_campaign_owner(campaign_id));

CREATE POLICY "authors can delete own campaign notes"
  ON public.campaign_notes FOR DELETE
  USING (author_id = auth.uid() AND public.is_campaign_member(campaign_id));

-- -----------------------------------------------------------------------
-- LOCATIONS
-- -----------------------------------------------------------------------
DROP POLICY IF EXISTS "campaign owners can insert locations"           ON public.locations;
DROP POLICY IF EXISTS "campaign owners can select locations"           ON public.locations;
DROP POLICY IF EXISTS "campaign members can select revealed locations"  ON public.locations;
DROP POLICY IF EXISTS "campaign owners can update locations"           ON public.locations;
DROP POLICY IF EXISTS "campaign owners can delete locations"           ON public.locations;

CREATE POLICY "campaign owners can insert locations"
  ON public.locations FOR INSERT
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign owners can select locations"
  ON public.locations FOR SELECT
  USING (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign members can select revealed locations"
  ON public.locations FOR SELECT
  USING (public.is_campaign_member(campaign_id) AND is_revealed = TRUE);

CREATE POLICY "campaign owners can update locations"
  ON public.locations FOR UPDATE
  USING (public.is_campaign_owner(campaign_id))
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign owners can delete locations"
  ON public.locations FOR DELETE
  USING (public.is_campaign_owner(campaign_id));

-- -----------------------------------------------------------------------
-- FACTIONS
-- -----------------------------------------------------------------------
DROP POLICY IF EXISTS "campaign owners can insert factions"           ON public.factions;
DROP POLICY IF EXISTS "campaign owners can select factions"           ON public.factions;
DROP POLICY IF EXISTS "campaign members can select revealed factions"  ON public.factions;
DROP POLICY IF EXISTS "campaign owners can update factions"           ON public.factions;
DROP POLICY IF EXISTS "campaign owners can delete factions"           ON public.factions;

CREATE POLICY "campaign owners can insert factions"
  ON public.factions FOR INSERT
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign owners can select factions"
  ON public.factions FOR SELECT
  USING (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign members can select revealed factions"
  ON public.factions FOR SELECT
  USING (public.is_campaign_member(campaign_id) AND is_revealed = TRUE);

CREATE POLICY "campaign owners can update factions"
  ON public.factions FOR UPDATE
  USING (public.is_campaign_owner(campaign_id))
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign owners can delete factions"
  ON public.factions FOR DELETE
  USING (public.is_campaign_owner(campaign_id));

-- -----------------------------------------------------------------------
-- FACTION MEMBERS
-- -----------------------------------------------------------------------
DROP POLICY IF EXISTS "campaign owners can insert faction members"  ON public.faction_members;
DROP POLICY IF EXISTS "campaign owners can select faction members"  ON public.faction_members;
DROP POLICY IF EXISTS "campaign members can select faction members" ON public.faction_members;
DROP POLICY IF EXISTS "campaign owners can update faction members"  ON public.faction_members;
DROP POLICY IF EXISTS "campaign owners can delete faction members"  ON public.faction_members;

CREATE POLICY "campaign owners can insert faction members"
  ON public.faction_members FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.factions f
      WHERE f.id = faction_id AND public.is_campaign_owner(f.campaign_id)
    )
  );

CREATE POLICY "campaign owners can select faction members"
  ON public.faction_members FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.factions f
      WHERE f.id = faction_id AND public.is_campaign_owner(f.campaign_id)
    )
  );

CREATE POLICY "campaign members can select faction members"
  ON public.faction_members FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.factions f
      JOIN public.characters c ON c.id = character_id
      WHERE f.id = faction_id
        AND public.is_campaign_member(f.campaign_id)
        AND f.is_revealed = TRUE
        AND (c.is_revealed = TRUE OR c.player_id = auth.uid())
    )
  );

CREATE POLICY "campaign owners can update faction members"
  ON public.faction_members FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.factions f
      WHERE f.id = faction_id AND public.is_campaign_owner(f.campaign_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.factions f
      WHERE f.id = faction_id AND public.is_campaign_owner(f.campaign_id)
    )
  );

CREATE POLICY "campaign owners can delete faction members"
  ON public.faction_members FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.factions f
      WHERE f.id = faction_id AND public.is_campaign_owner(f.campaign_id)
    )
  );

-- -----------------------------------------------------------------------
-- LORE ENTRIES
-- -----------------------------------------------------------------------
DROP POLICY IF EXISTS "campaign owners can insert lore entries"           ON public.lore_entries;
DROP POLICY IF EXISTS "campaign owners can select lore entries"           ON public.lore_entries;
DROP POLICY IF EXISTS "campaign members can select revealed lore entries"  ON public.lore_entries;
DROP POLICY IF EXISTS "campaign owners can update lore entries"           ON public.lore_entries;
DROP POLICY IF EXISTS "campaign owners can delete lore entries"           ON public.lore_entries;

CREATE POLICY "campaign owners can insert lore entries"
  ON public.lore_entries FOR INSERT
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign owners can select lore entries"
  ON public.lore_entries FOR SELECT
  USING (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign members can select revealed lore entries"
  ON public.lore_entries FOR SELECT
  USING (public.is_campaign_member(campaign_id) AND is_revealed = TRUE);

CREATE POLICY "campaign owners can update lore entries"
  ON public.lore_entries FOR UPDATE
  USING (public.is_campaign_owner(campaign_id))
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign owners can delete lore entries"
  ON public.lore_entries FOR DELETE
  USING (public.is_campaign_owner(campaign_id));

-- -----------------------------------------------------------------------
-- QUESTS
-- -----------------------------------------------------------------------
DROP POLICY IF EXISTS "campaign owners can insert quests"          ON public.quests;
DROP POLICY IF EXISTS "campaign owners can select quests"          ON public.quests;
DROP POLICY IF EXISTS "campaign members can select visible quests" ON public.quests;
DROP POLICY IF EXISTS "campaign owners can update quests"          ON public.quests;
DROP POLICY IF EXISTS "campaign owners can delete quests"          ON public.quests;

CREATE POLICY "campaign owners can insert quests"
  ON public.quests FOR INSERT
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign owners can select quests"
  ON public.quests FOR SELECT
  USING (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign members can select visible quests"
  ON public.quests FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
    AND status != 'hidden'
    AND is_revealed = TRUE
  );

CREATE POLICY "campaign owners can update quests"
  ON public.quests FOR UPDATE
  USING (public.is_campaign_owner(campaign_id))
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign owners can delete quests"
  ON public.quests FOR DELETE
  USING (public.is_campaign_owner(campaign_id));

-- -----------------------------------------------------------------------
-- STORY ARCS
-- -----------------------------------------------------------------------
DROP POLICY IF EXISTS "campaign owners can insert story arcs"  ON public.story_arcs;
DROP POLICY IF EXISTS "campaign owners can select story arcs"  ON public.story_arcs;
DROP POLICY IF EXISTS "campaign members can select story arcs" ON public.story_arcs;
DROP POLICY IF EXISTS "campaign owners can update story arcs"  ON public.story_arcs;
DROP POLICY IF EXISTS "campaign owners can delete story arcs"  ON public.story_arcs;

CREATE POLICY "campaign owners can insert story arcs"
  ON public.story_arcs FOR INSERT
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign owners can select story arcs"
  ON public.story_arcs FOR SELECT
  USING (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign members can select story arcs"
  ON public.story_arcs FOR SELECT
  USING (public.is_campaign_member(campaign_id));

CREATE POLICY "campaign owners can update story arcs"
  ON public.story_arcs FOR UPDATE
  USING (public.is_campaign_owner(campaign_id))
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign owners can delete story arcs"
  ON public.story_arcs FOR DELETE
  USING (public.is_campaign_owner(campaign_id));

-- -----------------------------------------------------------------------
-- TIMELINE EVENTS
-- -----------------------------------------------------------------------
DROP POLICY IF EXISTS "campaign owners can insert timeline events"  ON public.timeline_events;
DROP POLICY IF EXISTS "campaign owners can select timeline events"  ON public.timeline_events;
DROP POLICY IF EXISTS "campaign members can select timeline events" ON public.timeline_events;
DROP POLICY IF EXISTS "campaign owners can update timeline events"  ON public.timeline_events;
DROP POLICY IF EXISTS "campaign owners can delete timeline events"  ON public.timeline_events;

CREATE POLICY "campaign owners can insert timeline events"
  ON public.timeline_events FOR INSERT
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign owners can select timeline events"
  ON public.timeline_events FOR SELECT
  USING (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign members can select timeline events"
  ON public.timeline_events FOR SELECT
  USING (public.is_campaign_member(campaign_id));

CREATE POLICY "campaign owners can update timeline events"
  ON public.timeline_events FOR UPDATE
  USING (public.is_campaign_owner(campaign_id))
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign owners can delete timeline events"
  ON public.timeline_events FOR DELETE
  USING (public.is_campaign_owner(campaign_id));

-- -----------------------------------------------------------------------
-- MAPS
-- -----------------------------------------------------------------------
DROP POLICY IF EXISTS "campaign owners can insert maps"  ON public.maps;
DROP POLICY IF EXISTS "campaign owners can select maps"  ON public.maps;
DROP POLICY IF EXISTS "campaign members can select maps" ON public.maps;
DROP POLICY IF EXISTS "campaign owners can update maps"  ON public.maps;
DROP POLICY IF EXISTS "campaign owners can delete maps"  ON public.maps;

CREATE POLICY "campaign owners can insert maps"
  ON public.maps FOR INSERT
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign owners can select maps"
  ON public.maps FOR SELECT
  USING (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign members can select maps"
  ON public.maps FOR SELECT
  USING (public.is_campaign_member(campaign_id));

CREATE POLICY "campaign owners can update maps"
  ON public.maps FOR UPDATE
  USING (public.is_campaign_owner(campaign_id))
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign owners can delete maps"
  ON public.maps FOR DELETE
  USING (public.is_campaign_owner(campaign_id));

-- -----------------------------------------------------------------------
-- MAP PINS
-- -----------------------------------------------------------------------
DROP POLICY IF EXISTS "campaign owners can insert map pins"  ON public.map_pins;
DROP POLICY IF EXISTS "campaign owners can select map pins"  ON public.map_pins;
DROP POLICY IF EXISTS "campaign members can select map pins" ON public.map_pins;
DROP POLICY IF EXISTS "campaign owners can update map pins"  ON public.map_pins;
DROP POLICY IF EXISTS "campaign owners can delete map pins"  ON public.map_pins;

CREATE POLICY "campaign owners can insert map pins"
  ON public.map_pins FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.maps m
      WHERE m.id = map_id AND public.is_campaign_owner(m.campaign_id)
    )
  );

CREATE POLICY "campaign owners can select map pins"
  ON public.map_pins FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.maps m
      WHERE m.id = map_id AND public.is_campaign_owner(m.campaign_id)
    )
  );

CREATE POLICY "campaign members can select map pins"
  ON public.map_pins FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.maps m
      WHERE m.id = map_id AND public.is_campaign_member(m.campaign_id)
    )
  );

CREATE POLICY "campaign owners can update map pins"
  ON public.map_pins FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.maps m
      WHERE m.id = map_id AND public.is_campaign_owner(m.campaign_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.maps m
      WHERE m.id = map_id AND public.is_campaign_owner(m.campaign_id)
    )
  );

CREATE POLICY "campaign owners can delete map pins"
  ON public.map_pins FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.maps m
      WHERE m.id = map_id AND public.is_campaign_owner(m.campaign_id)
    )
  );

-- -----------------------------------------------------------------------
-- ENCOUNTERS
-- -----------------------------------------------------------------------
DROP POLICY IF EXISTS "campaign owners can insert encounters"  ON public.encounters;
DROP POLICY IF EXISTS "campaign owners can select encounters"  ON public.encounters;
DROP POLICY IF EXISTS "campaign members can select encounters" ON public.encounters;
DROP POLICY IF EXISTS "campaign owners can update encounters"  ON public.encounters;
DROP POLICY IF EXISTS "campaign owners can delete encounters"  ON public.encounters;

CREATE POLICY "campaign owners can insert encounters"
  ON public.encounters FOR INSERT
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign owners can select encounters"
  ON public.encounters FOR SELECT
  USING (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign members can select encounters"
  ON public.encounters FOR SELECT
  USING (public.is_campaign_member(campaign_id));

CREATE POLICY "campaign owners can update encounters"
  ON public.encounters FOR UPDATE
  USING (public.is_campaign_owner(campaign_id))
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign owners can delete encounters"
  ON public.encounters FOR DELETE
  USING (public.is_campaign_owner(campaign_id));

-- -----------------------------------------------------------------------
-- COMBATANTS
-- -----------------------------------------------------------------------
DROP POLICY IF EXISTS "campaign owners can insert combatants"  ON public.combatants;
DROP POLICY IF EXISTS "campaign owners can select combatants"  ON public.combatants;
DROP POLICY IF EXISTS "campaign members can select combatants" ON public.combatants;
DROP POLICY IF EXISTS "campaign owners can update combatants"  ON public.combatants;
DROP POLICY IF EXISTS "campaign owners can delete combatants"  ON public.combatants;

CREATE POLICY "campaign owners can insert combatants"
  ON public.combatants FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.encounters e
      WHERE e.id = encounter_id AND public.is_campaign_owner(e.campaign_id)
    )
  );

CREATE POLICY "campaign owners can select combatants"
  ON public.combatants FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.encounters e
      WHERE e.id = encounter_id AND public.is_campaign_owner(e.campaign_id)
    )
  );

CREATE POLICY "campaign members can select combatants"
  ON public.combatants FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.encounters e
      WHERE e.id = encounter_id AND public.is_campaign_member(e.campaign_id)
    )
  );

CREATE POLICY "campaign owners can update combatants"
  ON public.combatants FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.encounters e
      WHERE e.id = encounter_id AND public.is_campaign_owner(e.campaign_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.encounters e
      WHERE e.id = encounter_id AND public.is_campaign_owner(e.campaign_id)
    )
  );

CREATE POLICY "campaign owners can delete combatants"
  ON public.combatants FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.encounters e
      WHERE e.id = encounter_id AND public.is_campaign_owner(e.campaign_id)
    )
  );

-- =============================================================================
-- Done. All 16 tables, their indexes, triggers, and RLS policies are
-- fully applied idempotently.
-- =============================================================================
