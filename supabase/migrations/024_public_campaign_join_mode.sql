-- ─── Public Campaign Join Mode ────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.is_campaign_public(campaign_uuid UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.campaigns
    WHERE id = campaign_uuid
      AND deleted_at IS NULL
      AND COALESCE(settings->>'join_mode', 'private') = 'public'
  )
$$;

DROP POLICY IF EXISTS "campaigns_select" ON public.campaigns;
CREATE POLICY "campaigns_select"
  ON public.campaigns FOR SELECT
  USING (
    deleted_at IS NULL
    AND (
      created_by = auth.uid()
      OR public.is_campaign_member(id)
      OR public.is_campaign_public(id)
    )
  );

CREATE POLICY "campaign_members_insert_public_self"
  ON public.campaign_members FOR INSERT
  WITH CHECK (
    user_id = auth.uid()
    AND role = 'player'
    AND status = 'active'
    AND invited_at IS NULL
    AND public.is_campaign_public(campaign_id)
  );

CREATE OR REPLACE FUNCTION public.join_public_campaign(p_campaign_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_user_id UUID := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('error', 'Not authenticated');
  END IF;

  IF NOT public.is_campaign_public(p_campaign_id) THEN
    RETURN jsonb_build_object('error', 'This campaign is private.');
  END IF;

  INSERT INTO public.campaign_members (campaign_id, user_id, role, status, invited_at, joined_at)
  VALUES (p_campaign_id, v_user_id, 'player', 'active', NULL, NOW())
  ON CONFLICT (campaign_id, user_id)
  DO UPDATE SET
    role = 'player',
    status = 'active',
    joined_at = NOW();

  RETURN jsonb_build_object('campaign_id', p_campaign_id, 'joined', true);
END;
$$;
