-- ─── Migration 018: Proficiencies + Spell System ─────────────────────────────

-- Proficiency and expertise arrays on the character row
ALTER TABLE characters
  ADD COLUMN IF NOT EXISTS skill_proficiencies text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS save_proficiencies  text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS expertise           text[] DEFAULT '{}';

-- Spell slots stored as JSONB array: [{level, max, used}]
ALTER TABLE characters
  ADD COLUMN IF NOT EXISTS spell_slots jsonb DEFAULT '[]'::jsonb;

-- Known / prepared spells per character
CREATE TABLE IF NOT EXISTS character_spells (
  id           uuid        DEFAULT gen_random_uuid() PRIMARY KEY,
  character_id uuid        REFERENCES characters(id) ON DELETE CASCADE NOT NULL,
  name         text        NOT NULL,
  level        int         NOT NULL DEFAULT 0,   -- 0 = cantrip
  school       text,
  casting_time text,
  range        text,
  duration     text,
  description  text,
  is_prepared  boolean     DEFAULT false,
  is_known     boolean     DEFAULT true,
  created_at   timestamptz DEFAULT now(),
  UNIQUE(character_id, name)
);

ALTER TABLE character_spells ENABLE ROW LEVEL SECURITY;

-- Members can view spells of characters in their campaigns
CREATE POLICY "Members view character spells"
  ON character_spells FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM characters c
      WHERE c.id = character_spells.character_id
        AND (
          c.created_by = auth.uid()
          OR c.player_id = auth.uid()
          OR EXISTS (
            SELECT 1 FROM campaign_members cm
            WHERE cm.campaign_id = c.campaign_id
              AND cm.user_id = auth.uid()
          )
        )
    )
  );

-- Only owner / player can insert / update / delete
CREATE POLICY "Owners manage character spells"
  ON character_spells FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM characters c
      WHERE c.id = character_spells.character_id
        AND (c.created_by = auth.uid() OR c.player_id = auth.uid())
    )
  );
