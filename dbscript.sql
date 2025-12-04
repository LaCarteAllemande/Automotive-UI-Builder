CREATE TYPE cell_state AS ENUM ('enable', 'disable', 'occupied');

CREATE TABLE grids (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT,
  owner_id UUID, 
  created_at TIMESTAMPTZ DEFAULT now(),
);

CREATE TABLE cells (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  grid_id UUID NOT NULL REFERENCES grids(id) ON DELETE CASCADE,
  pos_x INT NOT NULL, 
  pos_y INT NOT NULL, 
  component_id TEXT NOT NULL, 
  width INT NOT NULL CHECK (width > 0),
  height INT NOT NULL CHECK (height > 0),
  state cell_state NOT NULL DEFAULT 'enable',
  CONSTRAINT un