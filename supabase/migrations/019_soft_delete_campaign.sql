-- Soft-delete helper for campaigns.
-- This avoids client-side dependence on RLS UPDATE nuances and keeps
-- ownership checks centralized.

CREATE OR REPLACE FUNCTION public.soft_delete_campaign(p_campaign_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF NOT public.is_campaign_owner(p_campaign_id) THEN
    RAISE EXCEPTION 'Permission denied';
  END IF;

  UPDATE public.campaigns
  SET
    deleted_at = NOW(),
    updated_at = NOW()
  WHERE id = p_campaign_id
    AND deleted_at IS NULL;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Campaign not found or already deleted';
  END IF;
END;
$$;

GRANT EXECUTE ON FUNCTION public.soft_delete_campaign(UUID) TO authenticated;
