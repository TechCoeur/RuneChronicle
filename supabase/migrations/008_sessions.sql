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
