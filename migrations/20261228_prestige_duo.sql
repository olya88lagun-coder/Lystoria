CREATE TABLE IF NOT EXISTS prestige_duo_orders (
  viewer_sub TEXT NOT NULL,
  mode TEXT NOT NULL CHECK (mode IN ('test', 'live')),
  order_id UUID PRIMARY KEY,
  payment_id TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  paid_at TIMESTAMPTZ,
  closed_at TIMESTAMPTZ
);

CREATE UNIQUE INDEX IF NOT EXISTS prestige_duo_active_order
  ON prestige_duo_orders (viewer_sub, mode) WHERE closed_at IS NULL;
