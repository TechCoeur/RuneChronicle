-- ─── Storage Policies for `maps` bucket (maps + campaign covers) ────────────

INSERT INTO storage.buckets (id, name, public)
VALUES ('maps', 'maps', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "maps_public_read" ON storage.objects;
CREATE POLICY "maps_public_read"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'maps');

DROP POLICY IF EXISTS "maps_auth_insert" ON storage.objects;
CREATE POLICY "maps_auth_insert"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'maps');

DROP POLICY IF EXISTS "maps_owner_update" ON storage.objects;
CREATE POLICY "maps_owner_update"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (bucket_id = 'maps' AND owner = auth.uid())
  WITH CHECK (bucket_id = 'maps' AND owner = auth.uid());

DROP POLICY IF EXISTS "maps_owner_delete" ON storage.objects;
CREATE POLICY "maps_owner_delete"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (bucket_id = 'maps' AND owner = auth.uid());
