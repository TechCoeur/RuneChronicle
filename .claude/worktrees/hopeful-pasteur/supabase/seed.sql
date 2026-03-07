-- Seed data for local development
-- Run: supabase db reset (which applies migrations then this seed file)

-- Note: auth.users must be created via Supabase Auth API or dashboard.
-- This seed assumes you create a test user and paste their UUID below.

-- Example: after creating a test user in the Supabase dashboard,
-- replace '00000000-0000-0000-0000-000000000001' with the actual user UUID.

-- INSERT INTO public.profiles (id, username, display_name)
-- VALUES ('00000000-0000-0000-0000-000000000001', 'dungeonmaster', 'Dungeon Master Dave');

-- INSERT INTO public.campaigns (name, description, created_by, dungeon_master_id)
-- VALUES (
--   'The Lost Mines of Phandelver',
--   'A classic starter campaign for new adventurers.',
--   '00000000-0000-0000-0000-000000000001',
--   '00000000-0000-0000-0000-000000000001'
-- );
