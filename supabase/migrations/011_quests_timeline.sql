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
