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
