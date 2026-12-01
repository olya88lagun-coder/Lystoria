-- Drop auto personal-beta for Chernobyl so mock checkout can grant it.
DELETE FROM world_access
WHERE work_id = 'chernobyl' AND source = 'personal-beta';

CREATE TABLE IF NOT EXISTS plan_entitlements (
  viewer_sub TEXT NOT NULL,
  plan_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'canceled')),
  source TEXT NOT NULL DEFAULT 'mock-checkout',
  starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ends_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (viewer_sub, plan_id)
);

CREATE INDEX IF NOT EXISTS plan_entitlements_viewer_idx
  ON plan_entitlements (viewer_sub);

CREATE TABLE IF NOT EXISTS catalog_waitlist (
  viewer_sub TEXT NOT NULL,
  catalog_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (viewer_sub, catalog_id)
);
