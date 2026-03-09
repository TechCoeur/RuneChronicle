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
