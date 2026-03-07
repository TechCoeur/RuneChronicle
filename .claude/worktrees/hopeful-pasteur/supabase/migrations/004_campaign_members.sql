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
