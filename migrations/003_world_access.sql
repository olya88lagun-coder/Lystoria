CREATE TABLE IF NOT EXISTS world_access (
  viewer_sub TEXT NOT NULL,
  work_id TEXT NOT NULL,
  access TEXT NOT NULL CHECK (access IN ('owned', 'plan')),
  source TEXT NOT NULL DEFAULT 'grant',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (viewer_sub, work_id)
);

CREATE INDEX IF NOT EXISTS world_access_viewer_idx ON world_access (viewer_sub);
