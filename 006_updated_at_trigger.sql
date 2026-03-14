-- Migration: 005_create_trader_preferences.sql
-- Stores explicit material and country preferences set by each trader.
-- Used as the strongest matching signal in the algorithm.
-- One row per trader (upserted on update).

CREATE TABLE trader_preferences (
  id         UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  trader_id  UUID         NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  materials  TEXT[]       NOT NULL DEFAULT '{}',  -- e.g. ARRAY['HMS1', 'Copper', 'Aluminum']
  countries  TEXT[]       NOT NULL DEFAULT '{}',  -- e.g. ARRAY['Turkey', 'Germany', 'Spain']
  created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Matching algorithm: look up preferences per trader
CREATE INDEX idx_trader_prefs_trader_id ON trader_preferences(trader_id);

-- Matching algorithm: find all traders interested in a material (GIN index for array contains)
CREATE INDEX idx_trader_prefs_materials ON trader_preferences USING GIN(materials);
CREATE INDEX idx_trader_prefs_countries ON trader_preferences USING GIN(countries);
