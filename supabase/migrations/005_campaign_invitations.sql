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
