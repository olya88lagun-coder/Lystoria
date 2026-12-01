ALTER TABLE work_progress
  ADD COLUMN IF NOT EXISTS app_stage TEXT NOT NULL DEFAULT 'production';

ALTER TABLE work_progress DROP CONSTRAINT IF EXISTS work_progress_pkey;

ALTER TABLE work_progress
  ADD PRIMARY KEY (viewer_sub, work_id, app_stage);

CREATE INDEX IF NOT EXISTS work_progress_viewer_stage_idx
  ON work_progress (viewer_sub, app_stage);
