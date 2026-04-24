-- ─── Campaign Invite Links & Privacy Hardening ───────────────────────────────

-- Allow link-only invites (email optional).
ALTER TABLE public.campaign_invitations
  ALTER COLUMN email DROP NOT NULL;

ALTER TABLE public.campaign_invitations
  DROP CONSTRAINT IF EXISTS campaign_invitations_email_format;

ALTER TABLE public.campaign_invitations
  ADD CONSTRAINT campaign_invitations_email_format
  CHECK (
    email IS NULL
    OR email ~* '^[^@]+@[^@]+\.[^@]+$'
  );

-- Tighten invitation updates to owners only.
DROP POLICY IF EXISTS "campaign_invitations_update" ON public.campaign_invitations;
CREATE POLICY "campaign_invitations_update_owner"
  ON public.campaign_invitations FOR UPDATE
  USING (public.is_campaign_owner(campaign_id))
  WITH CHECK (public.is_campaign_owner(campaign_id));

-- Accept invitation by token (security definer):
-- - requires authenticated user
-- - supports link-only invites (email IS NULL)
-- - enforces email match when invite is email-bound
CREATE OR REPLACE FUNCTION public.accept_invitation(p_token UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_invitation  campaign_invitations%ROWTYPE;
  v_user_id     UUID := auth.uid();
  v_user_email  TEXT;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('error', 'Not authenticated');
  END IF;

  SELECT lower(email) INTO v_user_email
  FROM auth.users
  WHERE id = v_user_id;

  SELECT * INTO v_invitation
  FROM campaign_invitations
  WHERE token = p_token
    AND status = 'pending'
    AND expires_at > NOW()
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'Invitation not found or expired');
  END IF;

  IF v_invitation.email IS NOT NULL AND lower(v_invitation.email) <> v_user_email THEN
    RETURN jsonb_build_object('error', 'This invitation was sent to a different email address.');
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

-- Decline invitation by token for authenticated users.
CREATE OR REPLACE FUNCTION public.decline_invitation(p_token UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_user_id UUID := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('error', 'Not authenticated');
  END IF;

  UPDATE campaign_invitations
  SET status = 'declined'
  WHERE token = p_token
    AND status = 'pending'
    AND expires_at > NOW();

  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'Invitation not found or expired');
  END IF;

  RETURN jsonb_build_object('ok', true);
END;
$$;
