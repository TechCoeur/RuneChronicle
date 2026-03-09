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
