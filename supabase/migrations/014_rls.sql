-- =============================================================================
-- 014_rls.sql
-- Row-Level Security policies for all tables introduced in 007-013.
--
-- Convention:
--   owner  = is_campaign_owner(campaign_id)  -> full CRUD
--   member = is_campaign_member(campaign_id)  -> SELECT only
--
-- For child tables that carry no direct campaign_id the campaign is resolved
-- through a sub-select on the parent table.
--
-- Helper functions used:
--   public.is_campaign_member(campaign_uuid UUID) RETURNS BOOLEAN
--   public.is_campaign_owner(campaign_uuid UUID)  RETURNS BOOLEAN
-- =============================================================================

-- =============================================================================
-- CHARACTERS
-- =============================================================================

-- Owners can insert characters into their campaigns.
CREATE POLICY "campaign owners can insert characters"
  ON public.characters
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Owners can view all characters (including unrevealed NPCs).
CREATE POLICY "campaign owners can select characters"
  ON public.characters
  FOR SELECT
  USING (
    deleted_at IS NULL
    AND public.is_campaign_owner(campaign_id)
  )
;

-- Members can view characters that are revealed (or their own PC).
CREATE POLICY "campaign members can select revealed characters"
  ON public.characters
  FOR SELECT
  USING (
    deleted_at IS NULL
    AND public.is_campaign_member(campaign_id)
    AND (
      is_revealed = TRUE
      OR player_id = auth.uid()
    )
  )
;

-- Owners can update any character in their campaigns.
CREATE POLICY "campaign owners can update characters"
  ON public.characters
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Players can update their own PC.
CREATE POLICY "players can update own character"
  ON public.characters
  FOR UPDATE
  USING (
    player_id = auth.uid()
    AND public.is_campaign_member(campaign_id)
    AND type = 'pc'
  )
  WITH CHECK (
    player_id = auth.uid()
    AND public.is_campaign_member(campaign_id)
    AND type = 'pc'
  )
;

-- Owners can delete characters.
CREATE POLICY "campaign owners can delete characters"
  ON public.characters
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- CHARACTER ITEMS
-- The campaign_id is resolved via the parent character.
-- =============================================================================

-- Owners can insert items for any character in their campaign.
CREATE POLICY "campaign owners can insert character items"
  ON public.character_items
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
;

-- Players can insert items for their own PC.
CREATE POLICY "players can insert own character items"
  ON public.character_items
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND c.player_id = auth.uid()
        AND public.is_campaign_member(c.campaign_id)
    )
  )
;

-- Owners can view all items for characters in their campaign.
CREATE POLICY "campaign owners can select character items"
  ON public.character_items
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
;

-- Members can view items for revealed characters (or their own PC).
CREATE POLICY "campaign members can select character items"
  ON public.character_items
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND public.is_campaign_member(c.campaign_id)
        AND (
          c.is_revealed = TRUE
          OR c.player_id = auth.uid()
        )
    )
  )
;

-- Owners can update any character items.
CREATE POLICY "campaign owners can update character items"
  ON public.character_items
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
;

-- Players can update items on their own PC.
CREATE POLICY "players can update own character items"
  ON public.character_items
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND c.player_id = auth.uid()
        AND public.is_campaign_member(c.campaign_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND c.player_id = auth.uid()
        AND public.is_campaign_member(c.campaign_id)
    )
  )
;

-- Owners can delete any character items.
CREATE POLICY "campaign owners can delete character items"
  ON public.character_items
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
;

-- Players can delete items on their own PC.
CREATE POLICY "players can delete own character items"
  ON public.character_items
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id
        AND c.player_id = auth.uid()
        AND public.is_campaign_member(c.campaign_id)
    )
  )
;

-- =============================================================================
-- CHARACTER RELATIONSHIPS
-- Campaign is resolved via either endpoint character.
-- =============================================================================

-- Owners can insert relationships between characters in their campaign.
CREATE POLICY "campaign owners can insert character relationships"
  ON public.character_relationships
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id_a
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
;

-- Owners can view all relationships.
CREATE POLICY "campaign owners can select character relationships"
  ON public.character_relationships
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id_a
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
;

-- Members can view relationships where both characters are revealed (or own PC).
CREATE POLICY "campaign members can select character relationships"
  ON public.character_relationships
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.characters ca
      JOIN public.characters cb ON cb.id = character_id_b
      WHERE ca.id = character_id_a
        AND public.is_campaign_member(ca.campaign_id)
        AND (ca.is_revealed = TRUE OR ca.player_id = auth.uid())
        AND (cb.is_revealed = TRUE OR cb.player_id = auth.uid())
    )
  )
;

-- Owners can update relationships in their campaign.
CREATE POLICY "campaign owners can update character relationships"
  ON public.character_relationships
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id_a
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id_a
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
;

-- Owners can delete relationships in their campaign.
CREATE POLICY "campaign owners can delete character relationships"
  ON public.character_relationships
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.characters c
      WHERE c.id = character_id_a
        AND public.is_campaign_owner(c.campaign_id)
    )
  )
;

-- =============================================================================
-- SESSIONS
-- =============================================================================

CREATE POLICY "campaign owners can insert sessions"
  ON public.sessions
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Owners can view all sessions (including dm_notes).
CREATE POLICY "campaign owners can select sessions"
  ON public.sessions
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can view all sessions (dm_notes column filtering is app-layer concern).
CREATE POLICY "campaign members can select sessions"
  ON public.sessions
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
  )
;

CREATE POLICY "campaign owners can update sessions"
  ON public.sessions
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can delete sessions"
  ON public.sessions
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- CAMPAIGN NOTES
-- =============================================================================

-- Owners can insert notes.
CREATE POLICY "campaign owners can insert campaign notes"
  ON public.campaign_notes
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can insert their own notes.
CREATE POLICY "campaign members can insert own campaign notes"
  ON public.campaign_notes
  FOR INSERT
  WITH CHECK (
    public.is_campaign_member(campaign_id)
    AND author_id = auth.uid()
  )
;

-- Owners can view all notes.
CREATE POLICY "campaign owners can select campaign notes"
  ON public.campaign_notes
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can view shared notes or their own notes.
CREATE POLICY "campaign members can select campaign notes"
  ON public.campaign_notes
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
    AND (
      is_shared = TRUE
      OR author_id = auth.uid()
    )
  )
;

-- Owners can update any note.
CREATE POLICY "campaign owners can update campaign notes"
  ON public.campaign_notes
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Authors can update their own notes.
CREATE POLICY "authors can update own campaign notes"
  ON public.campaign_notes
  FOR UPDATE
  USING (
    author_id = auth.uid()
    AND public.is_campaign_member(campaign_id)
  )
  WITH CHECK (
    author_id = auth.uid()
    AND public.is_campaign_member(campaign_id)
  )
;

-- Owners can delete any note.
CREATE POLICY "campaign owners can delete campaign notes"
  ON public.campaign_notes
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Authors can delete their own notes.
CREATE POLICY "authors can delete own campaign notes"
  ON public.campaign_notes
  FOR DELETE
  USING (
    author_id = auth.uid()
    AND public.is_campaign_member(campaign_id)
  )
;

-- =============================================================================
-- LOCATIONS
-- =============================================================================

CREATE POLICY "campaign owners can insert locations"
  ON public.locations
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Owners can view all locations (including unrevealed).
CREATE POLICY "campaign owners can select locations"
  ON public.locations
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can only see revealed locations.
CREATE POLICY "campaign members can select revealed locations"
  ON public.locations
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
    AND is_revealed = TRUE
  )
;

CREATE POLICY "campaign owners can update locations"
  ON public.locations
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can delete locations"
  ON public.locations
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- FACTIONS
-- =============================================================================

CREATE POLICY "campaign owners can insert factions"
  ON public.factions
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Owners can view all factions (including unrevealed).
CREATE POLICY "campaign owners can select factions"
  ON public.factions
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can only see revealed factions.
CREATE POLICY "campaign members can select revealed factions"
  ON public.factions
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
    AND is_revealed = TRUE
  )
;

CREATE POLICY "campaign owners can update factions"
  ON public.factions
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can delete factions"
  ON public.factions
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- FACTION MEMBERS
-- Campaign is resolved via the parent faction.
-- =============================================================================

CREATE POLICY "campaign owners can insert faction members"
  ON public.faction_members
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.factions f
      WHERE f.id = faction_id
        AND public.is_campaign_owner(f.campaign_id)
    )
  )
;

-- Owners can view all faction memberships.
CREATE POLICY "campaign owners can select faction members"
  ON public.faction_members
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.factions f
      WHERE f.id = faction_id
        AND public.is_campaign_owner(f.campaign_id)
    )
  )
;

-- Members see faction memberships only when both faction and character are revealed.
CREATE POLICY "campaign members can select faction members"
  ON public.faction_members
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.factions f
      JOIN public.characters c ON c.id = character_id
      WHERE f.id = faction_id
        AND public.is_campaign_member(f.campaign_id)
        AND f.is_revealed = TRUE
        AND (c.is_revealed = TRUE OR c.player_id = auth.uid())
    )
  )
;

CREATE POLICY "campaign owners can update faction members"
  ON public.faction_members
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.factions f
      WHERE f.id = faction_id
        AND public.is_campaign_owner(f.campaign_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.factions f
      WHERE f.id = faction_id
        AND public.is_campaign_owner(f.campaign_id)
    )
  )
;

CREATE POLICY "campaign owners can delete faction members"
  ON public.faction_members
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.factions f
      WHERE f.id = faction_id
        AND public.is_campaign_owner(f.campaign_id)
    )
  )
;

-- =============================================================================
-- LORE ENTRIES
-- =============================================================================

CREATE POLICY "campaign owners can insert lore entries"
  ON public.lore_entries
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Owners can view all lore (including unrevealed).
CREATE POLICY "campaign owners can select lore entries"
  ON public.lore_entries
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can only see revealed lore.
CREATE POLICY "campaign members can select revealed lore entries"
  ON public.lore_entries
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
    AND is_revealed = TRUE
  )
;

CREATE POLICY "campaign owners can update lore entries"
  ON public.lore_entries
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can delete lore entries"
  ON public.lore_entries
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- QUESTS
-- =============================================================================

CREATE POLICY "campaign owners can insert quests"
  ON public.quests
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Owners can view all quests (including hidden ones).
CREATE POLICY "campaign owners can select quests"
  ON public.quests
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can see quests that are revealed and not hidden.
CREATE POLICY "campaign members can select visible quests"
  ON public.quests
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
    AND status != 'hidden'
    AND is_revealed = TRUE
  )
;

CREATE POLICY "campaign owners can update quests"
  ON public.quests
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can delete quests"
  ON public.quests
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- STORY ARCS
-- =============================================================================

CREATE POLICY "campaign owners can insert story arcs"
  ON public.story_arcs
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can select story arcs"
  ON public.story_arcs
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can view all story arcs.
CREATE POLICY "campaign members can select story arcs"
  ON public.story_arcs
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
  )
;

CREATE POLICY "campaign owners can update story arcs"
  ON public.story_arcs
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can delete story arcs"
  ON public.story_arcs
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- TIMELINE EVENTS
-- =============================================================================

CREATE POLICY "campaign owners can insert timeline events"
  ON public.timeline_events
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can select timeline events"
  ON public.timeline_events
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can view all timeline events.
CREATE POLICY "campaign members can select timeline events"
  ON public.timeline_events
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
  )
;

CREATE POLICY "campaign owners can update timeline events"
  ON public.timeline_events
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can delete timeline events"
  ON public.timeline_events
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- MAPS
-- =============================================================================

CREATE POLICY "campaign owners can insert maps"
  ON public.maps
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can select maps"
  ON public.maps
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can view all maps.
CREATE POLICY "campaign members can select maps"
  ON public.maps
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
  )
;

CREATE POLICY "campaign owners can update maps"
  ON public.maps
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can delete maps"
  ON public.maps
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- MAP PINS
-- Campaign is resolved via the parent map.
-- =============================================================================

CREATE POLICY "campaign owners can insert map pins"
  ON public.map_pins
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.maps m
      WHERE m.id = map_id
        AND public.is_campaign_owner(m.campaign_id)
    )
  )
;

-- Owners can view all pins.
CREATE POLICY "campaign owners can select map pins"
  ON public.map_pins
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.maps m
      WHERE m.id = map_id
        AND public.is_campaign_owner(m.campaign_id)
    )
  )
;

-- Members can view pins on maps they can see.
CREATE POLICY "campaign members can select map pins"
  ON public.map_pins
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.maps m
      WHERE m.id = map_id
        AND public.is_campaign_member(m.campaign_id)
    )
  )
;

CREATE POLICY "campaign owners can update map pins"
  ON public.map_pins
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.maps m
      WHERE m.id = map_id
        AND public.is_campaign_owner(m.campaign_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.maps m
      WHERE m.id = map_id
        AND public.is_campaign_owner(m.campaign_id)
    )
  )
;

CREATE POLICY "campaign owners can delete map pins"
  ON public.map_pins
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.maps m
      WHERE m.id = map_id
        AND public.is_campaign_owner(m.campaign_id)
    )
  )
;

-- =============================================================================
-- ENCOUNTERS
-- =============================================================================

CREATE POLICY "campaign owners can insert encounters"
  ON public.encounters
  FOR INSERT
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

-- Owners can view all encounters.
CREATE POLICY "campaign owners can select encounters"
  ON public.encounters
  FOR SELECT
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- Members can view encounters (they participate in combat).
CREATE POLICY "campaign members can select encounters"
  ON public.encounters
  FOR SELECT
  USING (
    public.is_campaign_member(campaign_id)
  )
;

CREATE POLICY "campaign owners can update encounters"
  ON public.encounters
  FOR UPDATE
  USING (
    public.is_campaign_owner(campaign_id)
  )
  WITH CHECK (
    public.is_campaign_owner(campaign_id)
  )
;

CREATE POLICY "campaign owners can delete encounters"
  ON public.encounters
  FOR DELETE
  USING (
    public.is_campaign_owner(campaign_id)
  )
;

-- =============================================================================
-- COMBATANTS
-- Campaign is resolved via the parent encounter.
-- =============================================================================

CREATE POLICY "campaign owners can insert combatants"
  ON public.combatants
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.encounters e
      WHERE e.id = encounter_id
        AND public.is_campaign_owner(e.campaign_id)
    )
  )
;

-- Owners can view all combatants.
CREATE POLICY "campaign owners can select combatants"
  ON public.combatants
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.encounters e
      WHERE e.id = encounter_id
        AND public.is_campaign_owner(e.campaign_id)
    )
  )
;

-- Members can view combatants in encounters they can see.
CREATE POLICY "campaign members can select combatants"
  ON public.combatants
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.encounters e
      WHERE e.id = encounter_id
        AND public.is_campaign_member(e.campaign_id)
    )
  )
;

CREATE POLICY "campaign owners can update combatants"
  ON public.combatants
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.encounters e
      WHERE e.id = encounter_id
        AND public.is_campaign_owner(e.campaign_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.encounters e
      WHERE e.id = encounter_id
        AND public.is_campaign_owner(e.campaign_id)
    )
  )
;

CREATE POLICY "campaign owners can delete combatants"
  ON public.combatants
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.encounters e
      WHERE e.id = encounter_id
        AND public.is_campaign_owner(e.campaign_id)
    )
  )
;

