-- =============================================================================
-- 012_maps.sql
-- Maps and map pins
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Maps
-- ---------------------------------------------------------------------------
CREATE TABLE public.maps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID NOT NULL REFERENCES public.campaigns(id) ON DELETE CASCADE,
  name TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  type TEXT NOT NULL DEFAULT 'world' CHECK (type IN ('world', 'regional', 'dungeon')),
  image_url TEXT,
  natural_width INT,
  natural_height INT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX maps_campaign_idx ON public.maps(campaign_id);

CREATE TRIGGER set_maps_updated_at
  BEFORE UPDATE ON public.maps
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.maps ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- Map pins
-- ---------------------------------------------------------------------------
CREATE TABLE public.map_pins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  map_id UUID NOT NULL REFERENCES public.maps(id) ON DELETE CASCADE,
  x_pct DECIMAL NOT NULL CHECK (x_pct BETWEEN 0 AND 100),
  y_pct DECIMAL NOT NULL CHECK (y_pct BETWEEN 0 AND 100),
  label TEXT NOT NULL,
  description TEXT,
  pin_type TEXT DEFAULT 'location',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX map_pins_map_idx ON public.map_pins(map_id);

ALTER TABLE public.map_pins ENABLE ROW LEVEL SECURITY;
