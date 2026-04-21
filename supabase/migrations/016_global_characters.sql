-- =============================================================================
-- 016_global_characters.sql
-- Allow characters to exist outside of campaigns (global character roster).
-- Players create characters on their profile and assign one per campaign.
-- =============================================================================

-- Make campaign_id nullable: characters with NULL campaign_id are global.
ALTER TABLE public.characters
  ALTER COLUMN campaign_id DROP NOT NULL;

-- Track which character a campaign member is actively playing.
ALTER TABLE public.campaign_members
  ADD COLUMN character_id UUID REFERENCES public.characters(id) ON DELETE SET NULL;

-- Index for fast "all my characters" lookups.
CREATE INDEX characters_owner_idx
  ON public.characters(player_id)
  WHERE deleted_at IS NULL;

-- ─── RLS: drop old character policies ────────────────────────────────────────
DROP POLICY "campaign owners can insert characters"        ON public.characters;
DROP POLICY "campaign owners can select characters"        ON public.characters;
DROP POLICY "campaign members can select revealed characters" ON public.characters;
DROP POLICY "campaign owners can update characters"        ON public.characters;
DROP POLICY "players can update own character"             ON public.characters;
DROP POLICY "campaign owners can delete characters"        ON public.characters;

-- ─── RLS: new character policies ─────────────────────────────────────────────

-- INSERT: own global PC (no campaign) or campaign owner adding to their campaign.
CREATE POLICY "users can insert own characters"
  ON public.characters
  FOR INSERT
  WITH CHECK (
    (campaign_id IS NULL AND player_id = auth.uid())
    OR public.is_campaign_owner(campaign_id)
  );

-- SELECT: own characters, OR campaign owner sees all, OR member sees revealed.
CREATE POLICY "users can select own characters"
  ON public.characters
  FOR SELECT
  USING (
    deleted_at IS NULL
    AND (
      player_id = auth.uid()
      OR created_by = auth.uid()
      OR (campaign_id IS NOT NULL AND public.is_campaign_owner(campaign_id))
      OR (
        campaign_id IS NOT NULL
        AND public.is_campaign_member(campaign_id)
        AND (is_revealed = TRUE OR player_id = auth.uid())
      )
    )
  );

-- UPDATE: own characters, or campaign owner.
CREATE POLICY "users can update own characters"
  ON public.characters
  FOR UPDATE
  USING (
    deleted_at IS NULL
    AND (
      player_id = auth.uid()
      OR created_by = auth.uid()
      OR (campaign_id IS NOT NULL AND public.is_campaign_owner(campaign_id))
    )
  )
  WITH CHECK (
    player_id = auth.uid()
    OR created_by = auth.uid()
    OR (campaign_id IS NOT NULL AND public.is_campaign_owner(campaign_id))
  );

-- DELETE: own characters, or campaign owner.
CREATE POLICY "users can delete own characters"
  ON public.characters
  FOR DELETE
  USING (
    player_id = auth.uid()
    OR created_by = auth.uid()
    OR (campaign_id IS NOT NULL AND public.is_campaign_owner(campaign_id))
  );

-- ─── RLS: character items — extend to support global characters ───────────────
DROP POLICY "players can insert own character items"   ON public.character_items;
DROP POLICY "campaign members can select character items" ON public.character_items;
DROP POLICY "players can update own character items"   ON public.character_items;
DROP POLICY "players can delete own character items"   ON public.character_items;

CREATE POLICY "owners can insert own character items"
  ON public.character_items
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND (c.player_id = auth.uid() OR c.created_by = auth.uid()
             OR public.is_campaign_owner(c.campaign_id))
    )
  );

CREATE POLICY "owners and members can select character items"
  ON public.character_items
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND (
          c.player_id = auth.uid()
          OR c.created_by = auth.uid()
          OR public.is_campaign_owner(c.campaign_id)
          OR (
            c.campaign_id IS NOT NULL
            AND public.is_campaign_member(c.campaign_id)
            AND (c.is_revealed = TRUE OR c.player_id = auth.uid())
          )
        )
    )
  );

CREATE POLICY "owners can update own character items"
  ON public.character_items
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND (c.player_id = auth.uid() OR c.created_by = auth.uid()
             OR public.is_campaign_owner(c.campaign_id))
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND (c.player_id = auth.uid() OR c.created_by = auth.uid()
             OR public.is_campaign_owner(c.campaign_id))
    )
  );

CREATE POLICY "owners can delete own character items"
  ON public.character_items
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND (c.player_id = auth.uid() OR c.created_by = auth.uid()
             OR public.is_campaign_owner(c.campaign_id))
    )
  );

-- ─── RLS: campaign_members — allow member to update their own character_id ────
CREATE POLICY "members can update own character assignment"
  ON public.campaign_members
  FOR UPDATE
  USING  (user_id = auth.uid() AND status = 'active')
  WITH CHECK (user_id = auth.uid());
