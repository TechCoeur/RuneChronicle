-- ─── Profile Theme Preferences ────────────────────────────────────────────────

ALTER TABLE public.profiles
  ADD COLUMN theme_key TEXT,
  ADD COLUMN dark_mode BOOLEAN;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_theme_key_check
  CHECK (theme_key IS NULL OR theme_key IN ('parchment', 'arcane', 'gothic', 'heroic'));
