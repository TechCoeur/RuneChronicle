-- ─── Campaign Cover Image ─────────────────────────────────────────────────────

ALTER TABLE public.campaigns
  ADD COLUMN image_url TEXT;
