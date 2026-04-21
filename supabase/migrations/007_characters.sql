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
