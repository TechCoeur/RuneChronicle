-- =============================================================================
-- 015_character_level_cap.sql
-- Raise character level cap from 20 to 100
-- =============================================================================

ALTER TABLE public.characters
  DROP CONSTRAINT IF EXISTS characters_level_check,
  ADD CONSTRAINT characters_level_check CHECK (level BETWEEN 1 AND 100);
