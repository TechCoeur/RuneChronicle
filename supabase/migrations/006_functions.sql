-- ─── Helper Functions ─────────────────────────────────────────────────────────
-- Created here (after all tables exist) to avoid forward-reference errors.

-- Is the current user an active member of a campaign?
CREATE OR REPLACE FUNCTION public.is_campaign_member(campaign_uuid UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.campaign_members
    WHERE campaign_id = campaign_uuid
      AND user_id = auth.uid()
      AND status = 'active'
  )
$$;

-- Is the current user the creator or dungeon master of a campaign?
CREATE OR REPLACE FUNCTION public.is_campaign_owner(campaign_uuid UUID)
RETURNS BOOLEAN LANGUAGE sql SECURITY DEFINER STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.campaigns
    WHERE id = campaign_uuid
      AND (created_by = auth.uid() OR dungeon_master_id = auth.uid())
  )
$$;

-- ─── RLS Policies: campaigns ──────────────────────────────────────────────────

CREATE POLICY "campaigns_select"
  ON public.campaigns FOR SELECT
  USING (
    deleted_at IS NULL
    AND (
      created_by = auth.uid()
      OR public.is_campaign_member(id)
    )
  );

CREATE POLICY "campaigns_insert"
  ON public.campaigns FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND created_by = auth.uid());

CREATE POLICY "campaigns_update"
  ON public.campaigns FOR UPDATE
  USING (public.is_campaign_owner(id))
  WITH CHECK (public.is_campaign_owner(id));

-- ─── RLS Policies: campaign_members ──────────────────────────────────────────

CREATE POLICY "campaign_members_select"
  ON public.campaign_members FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
    OR public.is_campaign_owner(campaign_id)
  );

CREATE POLICY "campaign_members_insert"
  ON public.campaign_members FOR INSERT
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign_members_update"
  ON public.campaign_members FOR UPDATE
  USING (public.is_campaign_owner(campaign_id))
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign_members_delete"
  ON public.campaign_members FOR DELETE
  USING (public.is_campaign_owner(campaign_id));

-- ─── RLS Policies: campaign_invitations ──────────────────────────────────────

CREATE POLICY "campaign_invitations_select_owner"
  ON public.campaign_invitations FOR SELECT
  USING (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign_invitations_select_by_token"
  ON public.campaign_invitations FOR SELECT
  USING (
    status = 'pending'
    AND expires_at > NOW()
  );

CREATE POLICY "campaign_invitations_insert"
  ON public.campaign_invitations FOR INSERT
  WITH CHECK (public.is_campaign_owner(campaign_id));

CREATE POLICY "campaign_invitations_update"
  ON public.campaign_invitations FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
    OR auth.uid() IS NOT NULL
  );

-- ─── Accept Invitation ────────────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION public.accept_invitation(p_token UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_invitation  campaign_invitations%ROWTYPE;
  v_user_id     UUID := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('error', 'Not authenticated');
  END IF;

  SELECT * INTO v_invitation
  FROM campaign_invitations
  WHERE token = p_token
    AND status = 'pending'
    AND expires_at > NOW()
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'Invitation not found or expired');
  END IF;

  INSERT INTO campaign_members (campaign_id, user_id, role, status, invited_at, joined_at)
  VALUES (
    v_invitation.campaign_id,
    v_user_id,
    v_invitation.role,
    'active',
    v_invitation.created_at,
    NOW()
  )
  ON CONFLICT (campaign_id, user_id)
    DO UPDATE SET
      status = 'active',
      role = EXCLUDED.role,
      joined_at = NOW();

  UPDATE campaign_invitations
  SET status = 'accepted'
  WHERE id = v_invitation.id;

  RETURN jsonb_build_object(
    'campaign_id', v_invitation.campaign_id,
    'role', v_invitation.role
  );
END;
$$;

-- ─── Update Campaign Status (enforces state machine) ─────────────────────────

CREATE OR REPLACE FUNCTION public.update_campaign_status(
  p_campaign_id UUID,
  p_new_status  campaign_status
)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_current_status campaign_status;
BEGIN
  IF NOT is_campaign_owner(p_campaign_id) THEN
    RETURN jsonb_build_object('error', 'Permission denied');
  END IF;

  SELECT status INTO v_current_status
  FROM campaigns
  WHERE id = p_campaign_id AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'Campaign not found');
  END IF;

  IF NOT (
    (v_current_status = 'draft'   AND p_new_status = 'active')   OR
    (v_current_status = 'active'  AND p_new_status = 'paused')   OR
    (v_current_status = 'active'  AND p_new_status = 'ended')    OR
    (v_current_status = 'paused'  AND p_new_status = 'active')   OR
    (v_current_status = 'paused'  AND p_new_status = 'ended')    OR
    (v_current_status = 'ended'   AND p_new_status = 'archived')
  ) THEN
    RETURN jsonb_build_object(
      'error',
      format('Invalid transition: %s -> %s', v_current_status, p_new_status)
    );
  END IF;

  UPDATE campaigns
  SET
    status      = p_new_status,
    started_at  = CASE WHEN p_new_status = 'active'   AND started_at IS NULL THEN NOW() ELSE started_at  END,
    ended_at    = CASE WHEN p_new_status = 'ended'    THEN NOW() ELSE ended_at    END,
    archived_at = CASE WHEN p_new_status = 'archived' THEN NOW() ELSE archived_at END,
    updated_at  = NOW()
  WHERE id = p_campaign_id;

  RETURN jsonb_build_object('status', p_new_status);
END;
$$;
