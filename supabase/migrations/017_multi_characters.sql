-- =============================================================================
-- 017_multi_characters.sql
-- Allow a campaign member to bring multiple characters into a campaign.
-- Replaces the single campaign_members.character_id slot with a join table.
-- =============================================================================

CREATE TABLE public.campaign_member_characters (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id  UUID        NOT NULL REFERENCES public.campaigns(id)          ON DELETE CASCADE,
  member_id    UUID        NOT NULL REFERENCES public.campaign_members(id)   ON DELETE CASCADE,
  character_id UUID        NOT NULL REFERENCES public.characters(id)         ON DELETE CASCADE,
  added_at     TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(member_id, character_id)
);

CREATE INDEX cmc_member_idx   ON public.campaign_member_characters(member_id);
CREATE INDEX cmc_campaign_idx ON public.campaign_member_characters(campaign_id);
CREATE INDEX cmc_char_idx     ON public.campaign_member_characters(character_id);

ALTER TABLE public.campaign_member_characters ENABLE ROW LEVEL SECURITY;

-- ── Migrate existing single-character assignments ────────────────────────────
INSERT INTO public.campaign_member_characters (campaign_id, member_id, character_id)
SELECT cm.campaign_id, cm.id, cm.character_id
FROM   public.campaign_members cm
WHERE  cm.character_id IS NOT NULL
ON CONFLICT DO NOTHING;

-- ── RLS ─────────────────────────────────────────────────────────────────────

-- Any member of the campaign can see who is playing what.
CREATE POLICY "campaign members can view character assignments"
  ON public.campaign_member_characters
  FOR SELECT
  USING (public.is_campaign_member(campaign_id));

-- A user may only add their own characters to their own active membership.
CREATE POLICY "members can add own characters to campaign"
  ON public.campaign_member_characters
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.campaign_members cm
      WHERE  cm.id      = member_id
        AND  cm.user_id = auth.uid()
        AND  cm.status  = 'active'
    )
    AND EXISTS (
      SELECT 1 FROM public.characters c
      WHERE  c.id         = character_id
        AND  (c.player_id = auth.uid() OR c.created_by = auth.uid())
        AND  c.deleted_at IS NULL
    )
  );

-- A user may only remove their own character assignments.
CREATE POLICY "members can remove own character assignments"
  ON public.campaign_member_characters
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.campaign_members cm
      WHERE  cm.id      = member_id
        AND  cm.user_id = auth.uid()
    )
  );
