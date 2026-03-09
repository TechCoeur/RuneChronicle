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
