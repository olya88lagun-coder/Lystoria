CREATE TABLE IF NOT EXISTS work_progress (
  viewer_sub TEXT NOT NULL,
  work_id TEXT NOT NULL,
  bookmark JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (viewer_sub, work_id)
);

CREATE INDEX IF NOT EXISTS work_progress_viewer_idx ON work_progress (viewer_sub);
