-- Migration 003: 3D Food Models & Augmented Reality (AR) Support
-- Preserves all existing tables and data

CREATE TABLE IF NOT EXISTS food_3d_models (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
  menu_item_id UUID UNIQUE REFERENCES menu_items(id) ON DELETE CASCADE,
  model_url TEXT NOT NULL,
  ios_usdz_url TEXT,
  format TEXT NOT NULL DEFAULT 'glb' CHECK (format IN ('glb', 'gltf')),
  scale NUMERIC(5, 2) NOT NULL DEFAULT 1.00,
  ar_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE menu_items
  ADD COLUMN IF NOT EXISTS ar_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS glb_model_url TEXT,
  ADD COLUMN IF NOT EXISTS model_scale NUMERIC(5, 2) NOT NULL DEFAULT 1.00;

ALTER TABLE food_3d_models ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read food_3d_models"
  ON food_3d_models FOR SELECT USING (true);

CREATE POLICY "Admin manage food_3d_models"
  ON food_3d_models FOR ALL
  USING (get_user_role() IN ('super_admin', 'restaurant_owner'));
